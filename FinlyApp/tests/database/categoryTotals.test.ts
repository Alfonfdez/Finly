import { describe, it, expect, beforeAll, vi } from 'vitest';
import { initSqliteHarness, bootSqliteDb as boot } from './helpers/sqliteHarness';
import { TRANSACTION_TYPES } from '../../src/constants/types';
import { UNTAGGED_ID } from '../../src/database/helpers';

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
  (id, account_id, category_id, type, amount, description, photo, date, created_at, recurring_rule_id)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

// Seed ids: account 1 = My Wallet, category 3 = Groceries (expense),
// category 4 = Transport (expense), category 1 = Salary (income).
const ROWS: [number, number, string, number, string][] = [
  [1, 1, TRANSACTION_TYPES.expense, 10, '2026-10-01'],
  [2, 1, TRANSACTION_TYPES.expense, 20, '2026-10-31 23:30:00'],
  [3, 1, TRANSACTION_TYPES.income, 100, '2026-10-10 09:00:00'],
  [4, 1, TRANSACTION_TYPES.expense, 7, '2026-09-30 23:59:59'],
  [5, 1, TRANSACTION_TYPES.expense, 3, '2026-11-01'],
  [6, 5, TRANSACTION_TYPES.expense, 50, '2026-10-05'],
];

async function seed() {
  const booted = await boot();
  await booted.db.runAsync(
    'INSERT INTO accounts (id, user_id, name, initial_balance, icon, color, is_total, created_at) VALUES (5, 1, ?, 0, ?, ?, 0, ?)',
    'Cash', 'cash-outline', '#22D3EE', '2026-01-01 00:00:00',
  );
  for (const [id, accountId, type, amount, date] of ROWS) {
    await booted.db.runAsync(
      INSERT_TX,
      id,
      accountId,
      // Category 3 (Groceries) for expenses, category 1 (Salary) for income.
      type === TRANSACTION_TYPES.income ? 1 : 3,
      type,
      amount,
      `tx ${id}`,
      null,
      date,
      date,
      null,
    );
  }
  await booted.db.runAsync('INSERT INTO tags (id, user_id, name, created_at) VALUES (9, 1, ?, ?)', 'Work', '2026-01-01 00:00:00');
  await booted.db.runAsync('INSERT INTO tags (id, user_id, name, created_at) VALUES (10, 1, ?, ?)', 'Fun', '2026-01-01 00:00:00');
  // Transaction 2 carries both tags: it must still be counted once.
  await booted.db.runAsync('INSERT INTO transaction_tags (transaction_id, tag_id) VALUES (1, 9)');
  await booted.db.runAsync('INSERT INTO transaction_tags (transaction_id, tag_id) VALUES (2, 9)');
  await booted.db.runAsync('INSERT INTO transaction_tags (transaction_id, tag_id) VALUES (2, 10)');
  return booted;
}

const OCT_START = '2026-10-01 00:00:00';
const OCT_END = '2026-10-31 23:59:59';

describe('categoryTotals', () => {
  it('groups the amount by type and category for the account and period', async () => {
    const { transactionRepo } = await seed();

    const totals = await transactionRepo.categoryTotals(1, OCT_START, OCT_END);

    expect(totals.get(TRANSACTION_TYPES.expense)?.get(3)).toBe(30);
    expect(totals.get(TRANSACTION_TYPES.income)?.get(1)).toBe(100);
    // The other account's row and the out-of-period rows are excluded.
    expect(totals.get(TRANSACTION_TYPES.expense)?.get(6)).toBeUndefined();
    expect(totals.get(TRANSACTION_TYPES.expense)?.size).toBe(1);
  });

  it('normalizes date-only boundaries so the first and last day are included', async () => {
    const { transactionRepo } = await seed();

    const totals = await transactionRepo.categoryTotals(1, '2026-10-01', '2026-10-31');

    expect(totals.get(TRANSACTION_TYPES.expense)?.get(3)).toBe(30);
    expect(totals.get(TRANSACTION_TYPES.income)?.get(1)).toBe(100);
  });

  it('includes every account when the Total account is selected', async () => {
    const { transactionRepo } = await seed();

    const totals = await transactionRepo.categoryTotals(null, OCT_START, OCT_END);

    expect(totals.get(TRANSACTION_TYPES.expense)?.get(3)).toBe(80);
  });

  it('applies the tag filter without double-counting multi-tag rows', async () => {
    const { transactionRepo } = await seed();

    const tagged = await transactionRepo.categoryTotals(1, OCT_START, OCT_END, [9]);
    expect(tagged.get(TRANSACTION_TYPES.expense)?.get(3)).toBe(30);

    const multi = await transactionRepo.categoryTotals(1, OCT_START, OCT_END, [9, 10]);
    expect(multi.get(TRANSACTION_TYPES.expense)?.get(3)).toBe(30);
  });

  it('supports the untagged pseudo-tag and its union with tagged rows', async () => {
    const { transactionRepo } = await seed();

    const untagged = await transactionRepo.categoryTotals(1, OCT_START, OCT_END, [UNTAGGED_ID]);
    // Both expense rows are tagged, so only the untagged income row remains.
    expect(untagged.get(TRANSACTION_TYPES.expense)).toBeUndefined();
    expect(untagged.get(TRANSACTION_TYPES.income)?.get(1)).toBe(100);

    const both = await transactionRepo.categoryTotals(1, OCT_START, OCT_END, [9, UNTAGGED_ID]);
    expect(both.get(TRANSACTION_TYPES.expense)?.get(3)).toBe(30);
    expect(both.get(TRANSACTION_TYPES.income)?.get(1)).toBe(100);
  });

  it('returns an empty map when nothing matches', async () => {
    const { transactionRepo } = await seed();

    const totals = await transactionRepo.categoryTotals(1, '2025-01-01', '2025-01-31');

    expect(totals.size).toBe(0);
  });
});
