import { describe, expect, it, vi, beforeEach } from 'vitest';

import { transactionWrites } from '../../src/database/repositories/transactionRepo.writes';

const mocks = vi.hoisted(() => {
  const calls: string[] = [];
  let selectedRows: { photo: string | null }[] = [];
  let releasedResult: string[] = [];
  const run = () => {
    calls.push('run');
    return Promise.resolve({});
  };
  const fakeDb = {
    delete: vi.fn(() => {
      calls.push('delete');
      return { where: vi.fn(() => ({ run })), run };
    }),
    insert: vi.fn(() => ({ values: vi.fn(() => ({ run })) })),
    update: vi.fn(() => {
      calls.push('update');
      return { set: vi.fn(() => ({ where: vi.fn(() => ({ run })) })) };
    }),
    select: vi.fn(() => {
      calls.push('select');
      const rows = selectedRows;
      return {
        from: vi.fn(() => ({
          where: vi.fn(() => ({ all: vi.fn(async () => rows) })),
          all: vi.fn(async () => rows),
        })),
      };
    }),
  };
  return {
    calls,
    fakeDb,
    setSelectedRows: (rows: { photo: string | null }[]) => {
      selectedRows = rows;
    },
    setReleased: (uris: string[]) => {
      releasedResult = uris;
    },
    photoUrisFromRows: vi.fn((rows: { photo: string | null }[]) => {
      calls.push(`photos:${rows.length}`);
      return rows.flatMap(row => (row.photo ? JSON.parse(row.photo) as string[] : []));
    }),
    releasedPhotoUris: vi.fn(async (_db: unknown, candidates: Iterable<string>) => {
      calls.push(`releaseScan:${[...candidates].join(',')}`);
      return releasedResult;
    }),
    deletePhotoUris: vi.fn(async (uris: string[]) => {
      calls.push(`cleanup:${uris.join(',')}`);
    }),
    withTransaction: vi.fn(async (task: (db: unknown) => Promise<unknown>) => {
      calls.push('withTransaction');
      return task(fakeDb);
    }),
  };
});

vi.mock('../../src/database/drizzle/engine', () => ({
  getDrizzle: vi.fn(async () => mocks.fakeDb),
  withTransaction: mocks.withTransaction,
}));

vi.mock('../../src/database/photoCleanup', () => ({
  photoUrisFromRows: mocks.photoUrisFromRows,
  releasedPhotoUris: mocks.releasedPhotoUris,
  deletePhotoUris: mocks.deletePhotoUris,
}));

describe('transaction photo cleanup ordering', () => {
  beforeEach(() => {
    mocks.calls.length = 0;
    mocks.setSelectedRows([]);
    mocks.setReleased([]);
    mocks.photoUrisFromRows.mockClear();
    mocks.releasedPhotoUris.mockClear();
    mocks.deletePhotoUris.mockClear();
    mocks.withTransaction.mockReset().mockImplementation(async (task) => {
      mocks.calls.push('withTransaction');
      return task(mocks.fakeDb);
    });
    mocks.fakeDb.delete.mockClear();
    mocks.fakeDb.insert.mockClear();
    mocks.fakeDb.update.mockClear();
    mocks.fakeDb.select.mockClear();
  });

  it('delete captures the row photos inside the transaction, scans after the mutation and cleans after commit', async () => {
    mocks.setSelectedRows([{ photo: JSON.stringify(['a.jpg', 'b.jpg']) }]);
    mocks.setReleased(['b.jpg']);

    await transactionWrites.delete(7);

    expect(mocks.calls).toEqual([
      'withTransaction', 'select', 'photos:1', 'delete', 'run', 'releaseScan:a.jpg,b.jpg', 'cleanup:b.jpg',
    ]);
  });

  it('deleteMany captures photos in batches before deleting rows', async () => {
    mocks.setSelectedRows([{ photo: JSON.stringify(['a.jpg']) }]);
    mocks.setReleased(['a.jpg']);

    await transactionWrites.deleteMany([1, 2]);

    expect(mocks.calls).toEqual([
      'withTransaction', 'select', 'photos:1', 'delete', 'run', 'releaseScan:a.jpg', 'cleanup:a.jpg',
    ]);
  });

  it('deleteAllTransactions scans all photos after the full clear', async () => {
    mocks.setSelectedRows([{ photo: JSON.stringify(['x.jpg', 'y.jpg']) }]);
    mocks.setReleased(['x.jpg', 'y.jpg']);

    await transactionWrites.deleteAllTransactions();

    expect(mocks.calls).toEqual([
      'withTransaction', 'select', 'photos:1', 'delete', 'run', 'releaseScan:x.jpg,y.jpg', 'cleanup:x.jpg,y.jpg',
    ]);
  });

  it('updateWithTags scans old photos after the update and cleans them after commit', async () => {
    mocks.setSelectedRows([{ photo: JSON.stringify(['old.jpg']) }]);
    mocks.setReleased(['old.jpg']);

    await transactionWrites.updateWithTags(7, { photo: null }, []);

    expect(mocks.calls).toEqual([
      'withTransaction', 'select', 'photos:1', 'update', 'run', 'delete', 'run',
      'releaseScan:old.jpg', 'cleanup:old.jpg',
    ]);
  });

  it('update scans and cleans only when the photo field is part of the update', async () => {
    mocks.setSelectedRows([{ photo: JSON.stringify(['old.jpg']) }]);
    mocks.setReleased(['old.jpg']);

    await transactionWrites.update(7, { photo: null });
    expect(mocks.calls).toEqual([
      'withTransaction', 'select', 'photos:1', 'update', 'run', 'releaseScan:old.jpg', 'cleanup:old.jpg',
    ]);

    mocks.calls.length = 0;
    await transactionWrites.update(7, { amount: 5 });
    expect(mocks.calls).toEqual(['withTransaction', 'update', 'run']);
  });

  it('never deletes photos when the DB transaction fails', async () => {
    mocks.withTransaction.mockRejectedValueOnce(new Error('db boom'));
    await expect(transactionWrites.delete(3)).rejects.toThrow('db boom');
    expect(mocks.deletePhotoUris).not.toHaveBeenCalled();
  });

  it('does not touch the database for empty work', async () => {
    await transactionWrites.deleteMany([]);
    await transactionWrites.update(1, {});
    expect(mocks.calls).toEqual([]);
  });
});
