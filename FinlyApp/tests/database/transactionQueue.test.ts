import { describe, it, expect, vi } from 'vitest';
import { runExclusiveDb, runExclusiveWrite, runStatement, serializeTransactions } from '../../src/database/transactionQueue';
import type { DatabaseHandle } from '../../src/database/types';

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

describe('runExclusiveDb', () => {
  it('runs tasks one at a time, in call order', async () => {
    const events: string[] = [];
    let active = 0;
    let maxActive = 0;

    const task = (label: string, delay: number) => runExclusiveDb(async () => {
      active += 1;
      maxActive = Math.max(maxActive, active);
      events.push(`${label}:start`);
      await sleep(delay);
      events.push(`${label}:end`);
      active -= 1;
      return label;
    });

    await expect(Promise.all([task('a', 15), task('b', 1), task('c', 5)])).resolves.toEqual(['a', 'b', 'c']);
    expect(maxActive).toBe(1);
    expect(events).toEqual(['a:start', 'a:end', 'b:start', 'b:end', 'c:start', 'c:end']);
  });

  it('keeps the chain alive after a rejection', async () => {
    await expect(runExclusiveDb(async () => {
      throw new Error('boom');
    })).rejects.toThrow('boom');

    await expect(runExclusiveDb(async () => 'next')).resolves.toBe('next');
  });
});

function fakeHandle(overrides: Partial<DatabaseHandle> = {}): DatabaseHandle {
  return {
    execAsync: async () => {},
    runAsync: async () => ({ lastInsertRowId: 0, changes: 0 }),
    getFirstAsync: async <T = unknown>() => null as T | null,
    getAllAsync: async <T = unknown>() => [] as T[],
    withTransactionAsync: async task => {
      await task();
    },
    ...overrides,
  };
}

describe('serializeTransactions', () => {
  it('delegates reads and writes to the handle', async () => {
    const calls: string[] = [];
    const db = serializeTransactions(fakeHandle({
      execAsync: async source => {
        calls.push(`exec:${source}`);
      },
      runAsync: async source => {
        calls.push(`run:${source}`);
        return { lastInsertRowId: 7, changes: 1 };
      },
      getFirstAsync: async <T = unknown>() => ({ ok: true } as unknown as T),
      getAllAsync: async <T = unknown>() => [1, 2] as unknown as T[],
      withTransactionAsync: async task => {
        calls.push('tx:start');
        await task();
        calls.push('tx:end');
      },
    }));

    await db.execAsync('PRAGMA foreign_keys = ON;');
    await expect(db.runAsync('INSERT')).resolves.toEqual({ lastInsertRowId: 7, changes: 1 });
    await expect(db.getFirstAsync('SELECT 1')).resolves.toEqual({ ok: true });
    await expect(db.getAllAsync('SELECT 1')).resolves.toEqual([1, 2]);
    await db.withTransactionAsync(async () => {});

    expect(calls).toEqual([
      'exec:PRAGMA foreign_keys = ON;',
      'run:INSERT',
      'tx:start',
      'tx:end',
    ]);
  });

  it('never lets two transactions overlap', async () => {
    const events: string[] = [];
    let active = 0;
    let maxActive = 0;

    const db = serializeTransactions(fakeHandle({
      withTransactionAsync: async task => {
        active += 1;
        maxActive = Math.max(maxActive, active);
        events.push('start');
        await sleep(10);
        await task();
        events.push('end');
        active -= 1;
      },
    }));

    await Promise.all([
      db.withTransactionAsync(async () => {}),
      db.withTransactionAsync(async () => {}),
    ]);

    expect(maxActive).toBe(1);
    expect(events).toEqual(['start', 'end', 'start', 'end']);
  });
});

describe('runStatement', () => {
  it('never lets two statements overlap on the connection', async () => {
    let active = 0;
    let maxActive = 0;

    const statement = (label: string) => runStatement(async () => {
      active += 1;
      maxActive = Math.max(maxActive, active);
      await sleep(5);
      active -= 1;
      return label;
    });

    await expect(Promise.all([
      statement('a'),
      statement('b'),
      statement('c'),
    ])).resolves.toEqual(['a', 'b', 'c']);

    expect(maxActive).toBe(1);
  });

  it('runs the statements a transaction issues inline instead of deadlocking', async () => {
    const issued: string[] = [];
    const db = serializeTransactions(fakeHandle({
      runAsync: async source => {
        issued.push(source);
        return { lastInsertRowId: 1, changes: 1 };
      },
    }));

    const result = await Promise.race([
      db.withTransactionAsync(async () => { await db.runAsync('INSERT INTO t VALUES (1)'); }),
      sleep(1000).then(() => 'timeout' as const),
    ]);

    expect(result).not.toBe('timeout');
    expect(issued).toEqual(['INSERT INTO t VALUES (1)']);
  });

  it('makes an external write operation wait for the open transaction', async () => {
    const events: string[] = [];
    const db = serializeTransactions(fakeHandle({
      withTransactionAsync: async task => {
        events.push('tx:start');
        await sleep(20);
        await task();
        events.push('tx:end');
      },
    }));

    const tx = db.withTransactionAsync(async () => {});
    await sleep(1);
    const write = runExclusiveWrite(async () => { events.push('write'); });
    await Promise.all([tx, write]);

    expect(events).toEqual(['tx:start', 'tx:end', 'write']);
  });

  it('retries a statement once after a released shared object error', async () => {
    const logged = vi.spyOn(console, 'error').mockImplementation(() => {});
    let calls = 0;
    const db = serializeTransactions(fakeHandle({
      getAllAsync: async <T = unknown>() => {
        calls += 1;
        if (calls === 1) {
          throw Object.assign(new Error('prepareAsync rejected'), { code: 'ERR_USING_RELEASED_SHARED_OBJECT' });
        }
        return ['ok'] as unknown as T[];
      },
    }));

    try {
      await expect(db.getAllAsync('SELECT 1')).resolves.toEqual(['ok']);
      expect(calls).toBe(2);
      expect(logged).toHaveBeenCalledTimes(1);
    } finally {
      logged.mockRestore();
    }
  });

  it('does not retry other errors', async () => {
    let calls = 0;
    const db = serializeTransactions(fakeHandle({
      getAllAsync: async () => {
        calls += 1;
        throw new Error('no such table: nope');
      },
    }));

    await expect(db.getAllAsync('SELECT 1')).rejects.toThrow('no such table: nope');
    expect(calls).toBe(1);
  });
});
