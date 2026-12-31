import { eq, inArray, isNotNull } from 'drizzle-orm';
import { DB_NOW } from '../drizzle/timestamps';
import { withTransaction } from '../drizzle/engine';
import { transactions } from '../drizzle/schema';
import { chunkArray } from '../../utils/chunks';
import { MAX_SQL_PARAM_BATCH } from '../../constants/types';
import { deletePhotoUris, releasedPhotoUris } from '../photoCleanup';
import { parsePhotos, serializePhotos } from '../../utils/photoData';
import type { PhotoRef } from '../../utils/photoQueries';

export const transactionPhotoWrites = {
  /**
   * Removes the given photo URIs from every transaction that references them in
   * one transaction. Files are deleted after commit only when `deleteFiles` is
   * true and no remaining transaction references them.
   */
  async removePhotoUris(
    uris: string[],
    options: { deleteFiles?: boolean } = {},
  ): Promise<{ refsRemoved: number; releasedUris: string[] }> {
    const targets = new Set(uris);
    if (targets.size === 0) return { refsRemoved: 0, releasedUris: [] };
    const released = new Set<string>();
    let refsRemoved = 0;
    let filesToDelete: string[] = [];
    await withTransaction(async (db) => {
      const rows = await db
        .select({ id: transactions.id, photo: transactions.photo })
        .from(transactions)
        .where(isNotNull(transactions.photo))
        .all();
      for (const row of rows) {
        if (!row.photo) continue;
        const current = parsePhotos(row.photo);
        const kept = current.filter(uri => !targets.has(uri));
        if (kept.length === current.length) continue;
        for (const uri of current) {
          if (targets.has(uri)) released.add(uri);
        }
        refsRemoved += current.length - kept.length;
        await db
          .update(transactions)
          .set({ photo: serializePhotos(kept), updated_at: DB_NOW })
          .where(eq(transactions.id, row.id))
          .run();
      }
      if ((options.deleteFiles ?? true) && released.size > 0) {
        filesToDelete = await releasedPhotoUris(db, released);
      }
    });
    if (filesToDelete.length > 0) await deletePhotoUris(filesToDelete);
    return { refsRemoved, releasedUris: [...released] };
  },

  /**
   * Removes only the selected references (one transaction's occurrence), then
   * deletes app-owned files that no transaction references anymore.
   */
  async removePhotoRefs(refs: PhotoRef[]): Promise<{ refsRemoved: number; releasedUris: string[] }> {
    const byTransaction = new Map<number, Set<string>>();
    for (const ref of refs) {
      let uris = byTransaction.get(ref.transactionId);
      if (!uris) {
        uris = new Set<string>();
        byTransaction.set(ref.transactionId, uris);
      }
      uris.add(ref.uri);
    }
    if (byTransaction.size === 0) return { refsRemoved: 0, releasedUris: [] };

    const released = new Set<string>();
    let refsRemoved = 0;
    let filesToDelete: string[] = [];
    await withTransaction(async (db) => {
      const rows: { id: number; photo: string | null }[] = [];
      for (const batch of chunkArray([...byTransaction.keys()], MAX_SQL_PARAM_BATCH)) {
        rows.push(...await db
          .select({ id: transactions.id, photo: transactions.photo })
          .from(transactions)
          .where(inArray(transactions.id, batch))
          .all());
      }
      for (const row of rows) {
        const targets = byTransaction.get(row.id);
        if (!targets || !row.photo) continue;
        const current = parsePhotos(row.photo);
        const kept = current.filter(uri => !targets.has(uri));
        if (kept.length === current.length) continue;
        for (const uri of current) {
          if (targets.has(uri)) released.add(uri);
        }
        refsRemoved += current.length - kept.length;
        await db
          .update(transactions)
          .set({ photo: serializePhotos(kept), updated_at: DB_NOW })
          .where(eq(transactions.id, row.id))
          .run();
      }
      if (released.size > 0) filesToDelete = await releasedPhotoUris(db, released);
    });
    if (filesToDelete.length > 0) await deletePhotoUris(filesToDelete);
    return { refsRemoved, releasedUris: [...released] };
  },

  /**
   * Repoints photo URIs to their canonical content-addressed file in one
   * transaction (background duplicate cleanup), preserving `updated_at`.
   */
  async replacePhotoUris(mapping: Map<string, string>): Promise<{ refsUpdated: number; filesReleased: number }> {
    if (mapping.size === 0) return { refsUpdated: 0, filesReleased: 0 };
    const released = new Set<string>();
    let refsUpdated = 0;
    let filesToDelete: string[] = [];
    await withTransaction(async (db) => {
      const rows = await db
        .select({ id: transactions.id, photo: transactions.photo })
        .from(transactions)
        .where(isNotNull(transactions.photo))
        .all();
      for (const row of rows) {
        if (!row.photo) continue;
        const current = parsePhotos(row.photo);
        const replaced: string[] = [];
        const next = current.map((uri) => {
          const canonical = mapping.get(uri);
          if (!canonical || canonical === uri) return uri;
          replaced.push(uri);
          return canonical;
        });
        if (replaced.length === 0) continue;
        for (const uri of replaced) released.add(uri);
        refsUpdated += replaced.length;
        await db
          .update(transactions)
          .set({ photo: serializePhotos([...new Set(next)]) })
          .where(eq(transactions.id, row.id))
          .run();
      }
      if (released.size > 0) filesToDelete = await releasedPhotoUris(db, released);
    });
    if (filesToDelete.length > 0) await deletePhotoUris(filesToDelete);
    return { refsUpdated, filesReleased: filesToDelete.length };
  },
};
