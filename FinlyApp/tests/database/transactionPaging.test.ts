import { describe, it, expect, beforeAll, vi } from 'vitest';
import { initSqliteHarness, bootSqliteDb as boot } from './helpers/sqliteHarness';
import { RECURRING_VIEWS, SORT_BY, SORT_DIRECTIONS } from '../../src/constants/types';

vi.mock('../../src/database/photoCleanup', () => ({
  collectTransactionPhotos: vi.fn(async () => []),
  collectAllTransactionPhotos: vi.fn(async () => []),
  deletePhotoUris: vi.fn(async () => {}),
  deleteUnreferencedPhotoUris: vi.fn(async () => {}),
  photoUrisFromRows: vi.fn(() => []),
  releasedPhotoUris: vi.fn(async () => []),
}));

vi.mock('expo-sqlite', async () => {
  const mod = await import('./sqliteMock');
  return { openDatabaseSync: mod.openDatabaseSync };
});

await import('expo-sqlite');

beforeAll(initSqliteHarness);

const INSERT_TX = `INSERT INTO transactions
  (account_id, category_id, type, amount, description, photo, date, created_at, recurring_rule_id)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;

describe('transaction paging', () => {
  it('pages with a stable order and no overlap', async () => {
    const { db, transactionRepo } = await boot();

    for (const amount of [10, 50, 20, 40, 30]) {
      await db.runAsync(INSERT_TX, 1, 3, 'expense', amount, `t${amount}`, null, '2026-06-01 10:00:00', '2026-06-01 10:00:00', null);
    }

    const all = await transactionRepo.list({
      sortBy: SORT_BY.date,
      sortDirection: SORT_DIRECTIONS.desc,
    });
    // Same date: the id tiebreaker keeps the newest id first (insertion order 10,50,20,40,30).
    expect(all.map(t => t.amount)).toEqual([30, 40, 20, 50, 10]);

    const page = (offset: number) => transactionRepo.list({
      sortBy: SORT_BY.date,
      sortDirection: SORT_DIRECTIONS.desc,
      limit: 2,
      offset,
    });

    const pages = [...(await page(0)), ...(await page(2)), ...(await page(4))];
    expect(pages.map(t => t.id)).toEqual(all.map(t => t.id));
    expect(new Set(pages.map(t => t.id)).size).toBe(5);
    expect(await page(5)).toEqual([]);
  });

  it('sorts by amount in both directions', async () => {
    const { db, transactionRepo } = await boot();
    for (const amount of [10, 50, 20, 40, 30]) {
      await db.runAsync(INSERT_TX, 1, 3, 'expense', amount, null, null, '2026-06-01 10:00:00', '2026-06-01 10:00:00', null);
    }

    const ascending = await transactionRepo.list({ sortBy: SORT_BY.amount, sortDirection: SORT_DIRECTIONS.asc });
    expect(ascending.map(t => t.amount)).toEqual([10, 20, 30, 40, 50]);

    const descending = await transactionRepo.list({ sortBy: SORT_BY.amount, sortDirection: SORT_DIRECTIONS.desc });
    expect(descending.map(t => t.amount)).toEqual([50, 40, 30, 20, 10]);
  });

  it('sums the filtered set with netByFilters', async () => {
    const { db, transactionRepo } = await boot();
    await db.runAsync(INSERT_TX, 1, 3, 'expense', 10, null, null, '2026-06-01 10:00:00', '2026-06-01 10:00:00', null);
    await db.runAsync(INSERT_TX, 1, 3, 'expense', 40, null, null, '2026-06-01 10:00:00', '2026-06-01 10:00:00', null);
    await db.runAsync(INSERT_TX, 1, 1, 'income', 100, null, null, '2026-06-01 10:00:00', '2026-06-01 10:00:00', null);

    expect(await transactionRepo.netByFilters()).toBe(50);
    expect(await transactionRepo.netByFilters({ type: 'expense' })).toBe(-50);
    expect(await transactionRepo.netByFilters({ category_ids: [1] })).toBe(100);
  });

  it('filters by recurring view', async () => {
    const { db, transactionRepo } = await boot();
    await db.runAsync(
      `INSERT INTO recurring_rules
        (user_id, name, type, account_id, category_id, amount, description, frequency, interval, start_date, next_due, active)
        VALUES (1, 'Rent', 'expense', 1, 3, 10, NULL, 'monthly', 1, '2026-01-01', '2026-12-01', 1)`,
    );
    const ruleId = (await db.getFirstAsync<{ id: number }>('SELECT last_insert_rowid() AS id'))!.id;
    await db.runAsync(INSERT_TX, 1, 3, 'expense', 10, null, null, '2026-06-01 10:00:00', '2026-06-01 10:00:00', ruleId);
    await db.runAsync(INSERT_TX, 1, 3, 'expense', 20, null, null, '2026-06-02 10:00:00', '2026-06-02 10:00:00', null);

    const recurring = await transactionRepo.list({ recurring_view: RECURRING_VIEWS.recurring });
    expect(recurring.map(t => t.amount)).toEqual([10]);

    const oneTime = await transactionRepo.list({ recurring_view: RECURRING_VIEWS.oneTime });
    expect(oneTime.map(t => t.amount)).toEqual([20]);

    const all = await transactionRepo.list({ recurring_view: RECURRING_VIEWS.all });
    expect(all).toHaveLength(2);
  });
});
