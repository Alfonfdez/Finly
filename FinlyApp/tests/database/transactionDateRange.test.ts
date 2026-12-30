import { describe, it, expect, beforeAll, vi } from 'vitest';
import { initSqliteHarness, bootSqliteDb as boot } from './helpers/sqliteHarness';
import { USER_ID } from '../../src/constants/types';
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
  (account_id, category_id, type, amount, description, photo, date, created_at, recurring_rule_id)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;

const ROWS: [string, string, number][] = [
  ['before', '2026-09-30 23:59:59', 1],
  ['start-date-only', '2026-10-01', 2],
  ['start-timed', '2026-10-01 12:00:00', 3],
  ['middle-date-only', '2026-10-15', 4],
  ['end-date-only', '2026-10-31', 5],
  ['end-timed', '2026-10-31 23:30:00', 6],
  ['after', '2026-11-01', 7],
];

async function seed(): Promise<Awaited<ReturnType<typeof boot>>> {
  const booted = await boot();
  for (const [description, date, amount] of ROWS) {
    await booted.db.runAsync(
      INSERT_TX, 1, 3, 'expense', amount, description, null, date, date, null,
    );
  }
  return booted;
}

const OCTOBER_START = '2026-10-01 00:00:00';
const OCTOBER_END = '2026-10-31 23:59:59';

describe('legacy date-only transaction ranges', () => {
  it('lists date-only rows on the period start and end days', async () => {
    const { transactionRepo } = await seed();

    const rows = await transactionRepo.list({
      start_date: OCTOBER_START,
      end_date: OCTOBER_END,
    });

    expect(rows.map(row => row.description)).toEqual([
      'end-timed',
      'end-date-only',
      'middle-date-only',
      'start-timed',
      'start-date-only',
    ]);
  });

  it('normalizes a date-only end boundary', async () => {
    const { transactionRepo } = await seed();

    const rows = await transactionRepo.list({
      start_date: '2026-10-01',
      end_date: '2026-10-31',
    });

    expect(rows).toHaveLength(5);
    expect(rows.some(row => row.description === 'after')).toBe(false);
  });

  it('includes the rows in the net total', async () => {
    const { transactionRepo } = await seed();

    await expect(transactionRepo.netByFilters({
      start_date: OCTOBER_START,
      end_date: OCTOBER_END,
    })).resolves.toBe(-20);
  });

  it('includes the rows in the category usage counts and breakdown', async () => {
    const { transactionRepo } = await seed();

    const usage = await transactionRepo.getCategoryUsageCounts(
      USER_ID,
      'expense',
      OCTOBER_START,
      1,
    );
    // `getCategoryUsageCounts` has no end bound, so the November row is counted
    // too: 5 October rows + 1 November row. Before the fix the date-only
    // October 1 row was missed, leaving 5.
    expect(usage.find(row => row.id === 3)?.count).toBe(6);

    const breakdown = await transactionRepo.breakdownByCategoriesAndTags(
      1,
      [3],
      'expense',
      OCTOBER_START,
      OCTOBER_END,
    );
    const entries = breakdown.get(3) ?? [];
    expect(entries).toHaveLength(1);
    expect(entries[0].tag_id).toBe(UNTAGGED_ID);
    expect(entries[0].total).toBe(20);
  });
});
