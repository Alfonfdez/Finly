import { describe, it, expect, beforeAll, vi, beforeEach } from 'vitest';
import { initSqliteHarness, bootSqliteDb as boot } from './helpers/sqliteHarness';

const photoCleanup = vi.hoisted(() => ({
  collectTransactionPhotos: vi.fn(async () => [] as string[]),
  collectAllTransactionPhotos: vi.fn(async () => [] as string[]),
  deletePhotoUris: vi.fn(async () => {}),
  deleteUnreferencedPhotoUris: vi.fn(async (_uris: string[]) => {}),
}));

vi.mock('../../src/database/photoCleanup', () => photoCleanup);

vi.mock('expo-sqlite', async () => {
  const mod = await import('./sqliteMock');
  return { openDatabaseSync: mod.openDatabaseSync };
});

await import('expo-sqlite');

beforeAll(initSqliteHarness);

const INSERT_TX = `INSERT INTO transactions
  (account_id, category_id, type, amount, description, photo, date, created_at, updated_at)
  VALUES (1, ?, 'expense', 10, ?, ?, ?, ?, NULL)`;

const DATA_1 = 'data:image/jpeg;base64,QUJD';
const DATA_2 = 'data:image/png;base64,REVGRA==';
const FILE_1 = 'file:///doc/photos/photo_1_0.jpg';

async function seed() {
  const booted = await boot();
  await booted.db.runAsync(INSERT_TX, 3, 'newer', JSON.stringify([DATA_1, DATA_2]), '2026-12-30 10:00:00', '2026-12-30 10:00:00');
  await booted.db.runAsync(INSERT_TX, 3, 'older', JSON.stringify([DATA_1]), '2026-12-29 10:00:00', '2026-12-29 10:00:00');
  await booted.db.runAsync(INSERT_TX, 19, 'no photo', null, '2026-12-28 10:00:00', '2026-12-28 10:00:00');
  await booted.db.runAsync(INSERT_TX, 19, 'empty photo', '', '2026-12-27 10:00:00', '2026-12-27 10:00:00');
  await booted.db.runAsync(INSERT_TX, 19, 'file photo', JSON.stringify([FILE_1]), '2026-12-26 10:00:00', '2026-12-26 10:00:00');
  return booted;
}

async function getPhotoRow(db: Awaited<ReturnType<typeof boot>>['db'], description: string) {
  return db.getFirstAsync<{ photo: string | null; updated_at: string | null }>(
    'SELECT photo, updated_at FROM transactions WHERE description = ?',
    description,
  );
}

describe('transaction photos repository', () => {
  beforeEach(() => {
    photoCleanup.deleteUnreferencedPhotoUris.mockClear();
  });

  it('lists only transactions with a non-empty photo field, newest first', async () => {
    const { transactionRepo } = await seed();

    const rows = await transactionRepo.listWithPhotos();

    expect(rows.map(row => row.description)).toEqual(['newer', 'older', 'file photo']);
    expect(rows[0].photo).toBe(JSON.stringify([DATA_1, DATA_2]));
  });

  it('removes selected photo URIs from every transaction in one transaction and cleans files after commit', async () => {
    const { db, transactionRepo } = await seed();

    const result = await transactionRepo.removePhotoUris([DATA_1]);

    expect(result).toEqual({ refsRemoved: 2, releasedUris: [DATA_1] });
    expect(await getPhotoRow(db, 'newer')).toMatchObject({ photo: JSON.stringify([DATA_2]) });
    expect((await getPhotoRow(db, 'newer'))?.updated_at).not.toBeNull();
    expect(await getPhotoRow(db, 'older')).toMatchObject({ photo: null });
    expect((await getPhotoRow(db, 'older'))?.updated_at).not.toBeNull();
    expect(await getPhotoRow(db, 'file photo')).toEqual({ photo: JSON.stringify([FILE_1]), updated_at: null });
    expect(photoCleanup.deleteUnreferencedPhotoUris).toHaveBeenCalledWith([DATA_1]);
  });

  it('can drop missing references without touching files', async () => {
    const { db, transactionRepo } = await seed();

    const result = await transactionRepo.removePhotoUris([FILE_1], { deleteFiles: false });

    expect(result).toEqual({ refsRemoved: 1, releasedUris: [FILE_1] });
    expect(await getPhotoRow(db, 'file photo')).toMatchObject({ photo: null });
    expect(photoCleanup.deleteUnreferencedPhotoUris).not.toHaveBeenCalled();
  });

  it('does nothing for empty or unknown URI lists', async () => {
    const { db, transactionRepo } = await seed();
    const before = await db.getAllAsync('SELECT id, photo, updated_at FROM transactions ORDER BY id');

    expect(await transactionRepo.removePhotoUris([])).toEqual({ refsRemoved: 0, releasedUris: [] });
    expect(await transactionRepo.removePhotoUris(['data:image/jpeg;base64,AAAA'])).toEqual({ refsRemoved: 0, releasedUris: [] });
    expect(await db.getAllAsync('SELECT id, photo, updated_at FROM transactions ORDER BY id')).toEqual(before);
    expect(photoCleanup.deleteUnreferencedPhotoUris).not.toHaveBeenCalled();
  });

  it('rolls back the row changes when the transaction fails and never cleans files', async () => {
    const { db, transactionRepo } = await seed();
    // A trigger that aborts only the UPDATE keeps the failure inside the transaction.
    await db.execAsync(`
      CREATE TRIGGER fail_remove_photo BEFORE UPDATE ON transactions
      WHEN NEW.description = 'older'
      BEGIN SELECT RAISE(ABORT, 'update failed'); END;
    `);

    await expect(transactionRepo.removePhotoUris([DATA_1])).rejects.toThrow();
    const newer = await db.getFirstAsync<{ photo: string }>(
      "SELECT photo FROM transactions WHERE description = 'newer'",
    );
    const older = await db.getFirstAsync<{ photo: string }>(
      "SELECT photo FROM transactions WHERE description = 'older'",
    );
    expect(newer?.photo).toBe(JSON.stringify([DATA_1, DATA_2]));
    expect(older?.photo).toBe(JSON.stringify([DATA_1]));
    expect(photoCleanup.deleteUnreferencedPhotoUris).not.toHaveBeenCalled();
  });
});
