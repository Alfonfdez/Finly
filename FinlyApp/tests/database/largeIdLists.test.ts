import { describe, it, expect, beforeAll, vi } from 'vitest';
import { initSqliteHarness, bootSqliteDb as boot } from './helpers/sqliteHarness';

// Keep the real photo lookup (it is what the batching fixes); stub only the
// filesystem cleanup, which is native-only.
vi.mock('../../src/database/photoCleanup', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../src/database/photoCleanup')>();
  return { ...actual, deleteUnreferencedPhotoUris: vi.fn(async () => {}), deletePhotoUris: vi.fn(async () => {}) };
});

vi.mock('expo-sqlite', async () => {
  const mod = await import('./sqliteMock');
  return { openDatabaseSync: mod.openDatabaseSync };
});

await import('expo-sqlite');

beforeAll(initSqliteHarness);

const TOTAL = 1200;

describe('large id lists', () => {
  it('never exceeds one SQL batch for tags, photos or a bulk delete', async () => {
    const { db, transactionRepo, tagRepo } = await boot();

    await db.withTransactionAsync(async () => {
      for (let index = 0; index < TOTAL; index += 1) {
        await db.runAsync(
          'INSERT INTO transactions (account_id, category_id, type, amount, description, date, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
          1, 3, 'expense', 1, null, '2026-01-01 00:00:00', '2026-01-01 00:00:00',
        );
      }
    });

    const ids = (await db.getAllAsync<{ id: number }>('SELECT id FROM transactions')).map(row => row.id);
    expect(ids).toHaveLength(TOTAL);

    const tag = await tagRepo.create({ user_id: 1, name: 'Big list' });
    const firstId = ids[0];
    const lastId = ids[TOTAL - 1];
    await db.runAsync('INSERT INTO transaction_tags (transaction_id, tag_id) VALUES (?, ?)', firstId, tag.id);
    await db.runAsync('INSERT INTO transaction_tags (transaction_id, tag_id) VALUES (?, ?)', lastId, tag.id);

    const links = await transactionRepo.getTagsByTransactionIds(ids);
    expect(links.map(link => link.transaction_id).sort((a, b) => a - b)).toEqual([firstId, lastId].sort((a, b) => a - b));

    await db.runAsync('UPDATE transactions SET photo = ? WHERE id = ?', '["photo_1_1.png"]', firstId);
    await db.runAsync('UPDATE transactions SET photo = ? WHERE id = ?', '["photo_2_2.png"]', lastId);

    const { collectTransactionPhotos } = await import('../../src/database/photoCleanup');
    const photos = await collectTransactionPhotos('id', ...ids);
    expect(photos.sort()).toEqual(['photo_1_1.png', 'photo_2_2.png']);

    await expect(transactionRepo.deleteMany(ids)).resolves.toBeUndefined();
    expect(await db.getAllAsync('SELECT id FROM transactions')).toHaveLength(0);
    expect(await db.getAllAsync('SELECT transaction_id FROM transaction_tags')).toHaveLength(0);
  });
});
