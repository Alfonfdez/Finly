import { describe, it, expect, beforeAll, vi, beforeEach } from 'vitest';
import { initSqliteHarness, bootSqliteDb as boot } from './helpers/sqliteHarness';

const photoCleanup = vi.hoisted(() => ({
  deletePhotoUris: vi.fn(async (_uris: string[]) => {}),
}));

vi.mock('../../src/database/photoCleanup', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../src/database/photoCleanup')>();
  return {
    ...actual,
    deletePhotoUris: (uris: string[]) => photoCleanup.deletePhotoUris(uris),
  };
});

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
    photoCleanup.deletePhotoUris.mockClear();
  });

  it('lists only transactions with a non-empty photo field, newest first', async () => {
    const { transactionRepo } = await seed();

    const rows = await transactionRepo.listWithPhotos();

    expect(rows.map(row => row.description)).toEqual(['newer', 'older', 'file photo']);
    expect(rows[0].photo).toBe(JSON.stringify([DATA_1, DATA_2]));
  });

  it('removes selected photo URIs from every transaction and deletes only released files after commit', async () => {
    const { db, transactionRepo } = await seed();

    const result = await transactionRepo.removePhotoUris([DATA_1, FILE_1]);

    expect(result.refsRemoved).toBe(3);
    expect(new Set(result.releasedUris)).toEqual(new Set([DATA_1, FILE_1]));
    expect(await getPhotoRow(db, 'newer')).toMatchObject({ photo: JSON.stringify([DATA_2]) });
    expect((await getPhotoRow(db, 'newer'))?.updated_at).not.toBeNull();
    expect(await getPhotoRow(db, 'older')).toMatchObject({ photo: null });
    expect((await getPhotoRow(db, 'older'))?.updated_at).not.toBeNull();
    expect(await getPhotoRow(db, 'file photo')).toMatchObject({ photo: null });
    expect(photoCleanup.deletePhotoUris).toHaveBeenCalledWith([FILE_1]);
  });

  it('does not report file deletion when only inline data URIs are removed', async () => {
    const { db, transactionRepo } = await seed();

    const result = await transactionRepo.removePhotoUris([DATA_1]);

    expect(result).toEqual({ refsRemoved: 2, releasedUris: [DATA_1] });
    expect(await getPhotoRow(db, 'newer')).toMatchObject({ photo: JSON.stringify([DATA_2]) });
    expect(photoCleanup.deletePhotoUris).not.toHaveBeenCalled();
  });

  it('can drop missing references without touching files', async () => {
    const { db, transactionRepo } = await seed();

    const result = await transactionRepo.removePhotoUris([FILE_1], { deleteFiles: false });

    expect(result).toEqual({ refsRemoved: 1, releasedUris: [FILE_1] });
    expect(await getPhotoRow(db, 'file photo')).toMatchObject({ photo: null });
    expect(photoCleanup.deletePhotoUris).not.toHaveBeenCalled();
  });

  it('does nothing for empty or unknown URI lists', async () => {
    const { db, transactionRepo } = await seed();
    const before = await db.getAllAsync('SELECT id, photo, updated_at FROM transactions ORDER BY id');

    expect(await transactionRepo.removePhotoUris([])).toEqual({ refsRemoved: 0, releasedUris: [] });
    expect(await transactionRepo.removePhotoUris(['data:image/jpeg;base64,AAAA'])).toEqual({ refsRemoved: 0, releasedUris: [] });
    expect(await db.getAllAsync('SELECT id, photo, updated_at FROM transactions ORDER BY id')).toEqual(before);
    expect(photoCleanup.deletePhotoUris).not.toHaveBeenCalled();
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
    expect(photoCleanup.deletePhotoUris).not.toHaveBeenCalled();
  });

  it('keeps a shared content-addressed file until the last referencing transaction is deleted', async () => {
    const { db, transactionRepo } = await seed();
    const name = `photo_${'c'.repeat(64)}.jpg`;
    const sharedUri = `file:///doc/photos/${name}`;
    await db.runAsync(INSERT_TX, 3, 'shared-1', JSON.stringify([sharedUri]), '2026-12-25 10:00:00', '2026-12-25 10:00:00');
    await db.runAsync(INSERT_TX, 3, 'shared-2', JSON.stringify([sharedUri]), '2026-12-24 10:00:00', '2026-12-24 10:00:00');
    const rows = await db.getAllAsync<{ id: number; description: string }>(
      "SELECT id, description FROM transactions WHERE description IN ('shared-1', 'shared-2') ORDER BY id",
    );

    await transactionRepo.delete(rows[0].id);
    expect(photoCleanup.deletePhotoUris).not.toHaveBeenCalled();

    await transactionRepo.delete(rows[1].id);
    expect(photoCleanup.deletePhotoUris).toHaveBeenCalledWith([sharedUri]);
  });

  it('releases old photos on updateWithTags only when no other transaction still references them', async () => {
    const { db, transactionRepo } = await seed();
    const fileA = `file:///doc/photos/photo_${'d'.repeat(64)}.jpg`;
    const fileB = `file:///doc/photos/photo_${'e'.repeat(64)}.jpg`;
    await db.runAsync(INSERT_TX, 3, 'file-shared-1', JSON.stringify([fileA, fileB]), '2026-12-25 10:00:00', '2026-12-25 10:00:00');
    await db.runAsync(INSERT_TX, 3, 'file-shared-2', JSON.stringify([fileA]), '2026-12-24 10:00:00', '2026-12-24 10:00:00');
    const rows = await db.getAllAsync<{ id: number; description: string }>(
      "SELECT id, description FROM transactions WHERE description IN ('file-shared-1', 'file-shared-2') ORDER BY id",
    );
    const first = rows.find(row => row.description === 'file-shared-1')!;
    const second = rows.find(row => row.description === 'file-shared-2')!;

    await transactionRepo.updateWithTags(first.id, { photo: JSON.stringify([fileB]) }, []);
    expect(photoCleanup.deletePhotoUris).not.toHaveBeenCalled();

    await transactionRepo.updateWithTags(second.id, { photo: null }, []);
    expect(photoCleanup.deletePhotoUris).toHaveBeenCalledWith([fileA]);
  });

  it('releases category-shared photos only when the last referencing category is deleted', async () => {
    const { db } = await boot();
    const { categoryRepo } = await import('../../src/database/repositories/categoryRepo');
    const sharedName = `photo_${'a'.repeat(64)}.jpg`;
    const sharedUri = `file:///doc/photos/${sharedName}`;
    await db.runAsync(INSERT_TX, 3, 'cat-shared-1', JSON.stringify([sharedUri]), '2026-12-23 10:00:00', '2026-12-23 10:00:00');
    await db.runAsync(INSERT_TX, 19, 'cat-shared-2', JSON.stringify([sharedUri]), '2026-12-22 10:00:00', '2026-12-22 10:00:00');

    await categoryRepo.delete(3);
    expect(photoCleanup.deletePhotoUris).not.toHaveBeenCalled();

    await categoryRepo.delete(19);
    expect(photoCleanup.deletePhotoUris).toHaveBeenCalledWith([sharedUri]);
  });

  it('removes only the selected transaction reference and keeps a shared file until the last reference', async () => {
    const { db, transactionRepo } = await seed();
    const sharedName = `photo_${'f'.repeat(64)}.jpg`;
    const sharedUri = `file:///doc/photos/${sharedName}`;
    await db.runAsync(INSERT_TX, 3, 'ref-shared-1', JSON.stringify([sharedUri]), '2026-12-25 10:00:00', '2026-12-25 10:00:00');
    await db.runAsync(INSERT_TX, 3, 'ref-shared-2', JSON.stringify([sharedUri]), '2026-12-24 10:00:00', '2026-12-24 10:00:00');
    const rows = await db.getAllAsync<{ id: number; description: string }>(
      "SELECT id, description FROM transactions WHERE description IN ('ref-shared-1', 'ref-shared-2') ORDER BY id",
    );
    const first = rows.find(row => row.description === 'ref-shared-1')!;
    const second = rows.find(row => row.description === 'ref-shared-2')!;

    const firstResult = await transactionRepo.removePhotoRefs([{ transactionId: first.id, uri: sharedUri }]);
    expect(firstResult).toEqual({ refsRemoved: 1, releasedUris: [sharedUri] });
    expect(await getPhotoRow(db, 'ref-shared-1')).toMatchObject({ photo: null });
    expect((await getPhotoRow(db, 'ref-shared-1'))?.updated_at).not.toBeNull();
    expect(await getPhotoRow(db, 'ref-shared-2')).toMatchObject({ photo: JSON.stringify([sharedUri]) });
    expect(photoCleanup.deletePhotoUris).not.toHaveBeenCalled();

    const secondResult = await transactionRepo.removePhotoRefs([{ transactionId: second.id, uri: sharedUri }]);
    expect(secondResult).toEqual({ refsRemoved: 1, releasedUris: [sharedUri] });
    expect(await getPhotoRow(db, 'ref-shared-2')).toMatchObject({ photo: null });
    expect(photoCleanup.deletePhotoUris).toHaveBeenCalledWith([sharedUri]);
  });

  it('ignores unknown references and removes only the targeted transaction occurrence', async () => {
    const { db, transactionRepo } = await seed();
    const before = await db.getAllAsync('SELECT id, photo, updated_at FROM transactions ORDER BY id');

    expect(await transactionRepo.removePhotoRefs([{ transactionId: 999, uri: DATA_1 }]))
      .toEqual({ refsRemoved: 0, releasedUris: [] });
    expect(await transactionRepo.removePhotoRefs([{ transactionId: 1, uri: 'missing-uri' }]))
      .toEqual({ refsRemoved: 0, releasedUris: [] });
    expect(await db.getAllAsync('SELECT id, photo, updated_at FROM transactions ORDER BY id')).toEqual(before);
    expect(photoCleanup.deletePhotoUris).not.toHaveBeenCalled();
  });

  it('rolls back removePhotoRefs when the transaction fails and cleans no files', async () => {
    const { db, transactionRepo } = await seed();
    const rows = await db.getAllAsync<{ id: number; description: string }>(
      "SELECT id, description FROM transactions WHERE description IN ('newer', 'older') ORDER BY id",
    );
    const newer = rows.find(row => row.description === 'newer')!;
    await db.execAsync(`
      CREATE TRIGGER fail_remove_ref BEFORE UPDATE ON transactions
      WHEN NEW.description = 'newer'
      BEGIN SELECT RAISE(ABORT, 'update failed'); END;
    `);

    await expect(transactionRepo.removePhotoRefs([{ transactionId: newer.id, uri: DATA_1 }])).rejects.toThrow();
    expect(await getPhotoRow(db, 'newer')).toMatchObject({ photo: JSON.stringify([DATA_1, DATA_2]) });
    expect(photoCleanup.deletePhotoUris).not.toHaveBeenCalled();
  });

  it('repoints old photo URIs to the canonical file, dedupes, keeps updated_at and deletes old files after commit', async () => {
    const { db, transactionRepo } = await seed();
    const canonicalName = `photo_${'1'.repeat(64)}.jpg`;
    const canonicalUri = `file:///doc/photos/${canonicalName}`;
    const oldCanonical = 'file:///doc/photos/photo_1_0.jpg';
    const oldLegacy = 'file:///doc/photo_1_0.jpg';
    await db.runAsync(INSERT_TX, 3, 'dedupe-1', JSON.stringify([FILE_1, FILE_1]), '2026-12-25 10:00:00', '2026-12-25 10:00:00');
    await db.runAsync(INSERT_TX, 3, 'dedupe-2', JSON.stringify([oldLegacy]), '2026-12-24 10:00:00', '2026-12-24 10:00:00');
    const mapping = new Map([
      [FILE_1, canonicalUri],
      [oldCanonical, canonicalUri],
      [oldLegacy, canonicalUri],
    ]);

    const result = await transactionRepo.replacePhotoUris(mapping);

    expect(result).toEqual({ refsUpdated: 4, filesReleased: 2 });
    // FILE_1 appeared twice and was mapped twice; the stored row is deduped.
    expect(await getPhotoRow(db, 'dedupe-1')).toEqual({ photo: JSON.stringify([canonicalUri]), updated_at: null });
    expect(await getPhotoRow(db, 'dedupe-2')).toEqual({ photo: JSON.stringify([canonicalUri]), updated_at: null });
    expect(photoCleanup.deletePhotoUris).toHaveBeenCalledWith([FILE_1, oldLegacy]);
  });

  it('does nothing for an empty mapping and rolls back replacePhotoUris without deleting files', async () => {
    const { db, transactionRepo } = await seed();
    const before = await db.getAllAsync('SELECT id, photo, updated_at FROM transactions ORDER BY id');

    expect(await transactionRepo.replacePhotoUris(new Map())).toEqual({ refsUpdated: 0, filesReleased: 0 });
    expect(await db.getAllAsync('SELECT id, photo, updated_at FROM transactions ORDER BY id')).toEqual(before);

    await db.execAsync(`
      CREATE TRIGGER fail_replace_photo BEFORE UPDATE ON transactions
      WHEN NEW.description = 'older'
      BEGIN SELECT RAISE(ABORT, 'update failed'); END;
    `);
    const canonicalUri = `file:///doc/photos/photo_${'2'.repeat(64)}.jpg`;
    await expect(transactionRepo.replacePhotoUris(new Map([[DATA_1, canonicalUri]]))).rejects.toThrow();
    expect(await getPhotoRow(db, 'newer')).toMatchObject({ photo: JSON.stringify([DATA_1, DATA_2]) });
    expect(await getPhotoRow(db, 'older')).toMatchObject({ photo: JSON.stringify([DATA_1]) });
    expect(photoCleanup.deletePhotoUris).not.toHaveBeenCalled();
  });

  it('releases account-shared photos only when the last referencing account is deleted', async () => {
    const { db } = await boot();
    const { accountRepo } = await import('../../src/database/repositories/accountRepo');
    const other = await accountRepo.create({
      user_id: 1,
      name: 'Second Wallet',
      initial_balance: 0,
      icon: 'cash-outline',
      color: '#22D3EE',
      description: '',
      is_total: 0,
    });
    const sharedName = `photo_${'b'.repeat(64)}.jpg`;
    const sharedUri = `file:///doc/photos/${sharedName}`;
    const insertForAccount = `INSERT INTO transactions
      (account_id, category_id, type, amount, description, photo, date, created_at, updated_at)
      VALUES (?, 3, 'expense', 10, ?, ?, ?, ?, NULL)`;
    await db.runAsync(insertForAccount, 1, 'acc-shared-1', JSON.stringify([sharedUri]), '2026-12-21 10:00:00', '2026-12-21 10:00:00');
    await db.runAsync(insertForAccount, other.id, 'acc-shared-2', JSON.stringify([sharedUri]), '2026-12-20 10:00:00', '2026-12-20 10:00:00');

    await accountRepo.delete(1);
    expect(photoCleanup.deletePhotoUris).not.toHaveBeenCalled();

    await accountRepo.delete(other.id);
    expect(photoCleanup.deletePhotoUris).toHaveBeenCalledWith([sharedUri]);
  });
});
