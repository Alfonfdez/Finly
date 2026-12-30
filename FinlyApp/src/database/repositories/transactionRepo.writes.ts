import { eq, inArray, isNotNull, sql } from 'drizzle-orm';
import { DB_NOW } from '../drizzle/timestamps';
import { getDrizzle, withTransaction, type DrizzleDb } from '../drizzle/engine';
import { transactionTags, transactions } from '../drizzle/schema';
import { runResultOf } from '../drizzle/proxy';
import type { Transaction } from '../types';
import { dbTimestamp } from '../../utils/dbDates';
import { chunkArray } from '../../utils/chunks';
import { MAX_SQL_PARAM_BATCH } from '../../constants/types';
import { deletePhotoUris, photoUrisFromRows, releasedPhotoUris } from '../photoCleanup';
import { parsePhotos, serializePhotos } from '../../utils/photoData';
import type { PhotoRef } from '../../utils/photoQueries';
import { serializeWrites } from '../transactionQueue';
import { pickDefined } from './repoHelpers';

const UPDATE_FIELDS = [
  'account_id',
  'category_id',
  'type',
  'amount',
  'description',
  'photo',
  'date',
] as const;

function transactionUpdateSet(data: Partial<Omit<Transaction, 'id' | 'created_at' | 'updated_at'>>) {
  return pickDefined(data, [...UPDATE_FIELDS]);
}

/** Applies a transaction update inside the caller's transaction, returning old photo candidates. */
async function applyTransactionUpdate(
  db: DrizzleDb,
  id: number,
  data: Partial<Omit<Transaction, 'id' | 'created_at' | 'updated_at'>>,
): Promise<string[]> {
  const set = transactionUpdateSet(data);
  if (Object.keys(set).length === 0) return [];
  const candidates = 'photo' in set
    ? photoUrisFromRows(
      await db.select({ photo: transactions.photo }).from(transactions).where(eq(transactions.id, id)).all(),
    )
    : [];
  await db
    .update(transactions)
    .set({ ...set, updated_at: DB_NOW })
    .where(eq(transactions.id, id))
    .run();
  return candidates;
}

const transactionWritesBase = {
  async create(data: Omit<Transaction, 'id' | 'created_at' | 'updated_at'>): Promise<Transaction> {
    const db = await getDrizzle();
    const result = await db
      .insert(transactions)
      .values({
        account_id: data.account_id,
        category_id: data.category_id,
        type: data.type,
        amount: data.amount,
        description: data.description ?? null,
        photo: data.photo ?? null,
        date: data.date,
      })
      .run();
    return { ...data, id: runResultOf(result).lastInsertRowId, created_at: dbTimestamp(), updated_at: null };
  },

  async update(id: number, data: Partial<Omit<Transaction, 'id' | 'created_at' | 'updated_at'>>): Promise<void> {
    if (Object.keys(transactionUpdateSet(data)).length === 0) return;
    const released = await withTransaction(async (db) => {
      const candidates = await applyTransactionUpdate(db, id, data);
      return candidates.length > 0 ? releasedPhotoUris(db, candidates) : [];
    });
    if (released.length > 0) await deletePhotoUris(released);
  },

  async delete(id: number): Promise<void> {
    const released = await withTransaction(async (db) => {
      const candidates = photoUrisFromRows(
        await db.select({ photo: transactions.photo }).from(transactions).where(eq(transactions.id, id)).all(),
      );
      await db.delete(transactions).where(eq(transactions.id, id)).run();
      return candidates.length > 0 ? releasedPhotoUris(db, candidates) : [];
    });
    if (released.length > 0) await deletePhotoUris(released);
  },

  async deleteMany(ids: number[]): Promise<void> {
    if (ids.length === 0) return;
    const released = await withTransaction(async (db) => {
      const candidates: string[] = [];
      for (const batch of chunkArray(ids, MAX_SQL_PARAM_BATCH)) {
        const rows = await db
          .select({ photo: transactions.photo })
          .from(transactions)
          .where(inArray(transactions.id, batch))
          .all();
        candidates.push(...photoUrisFromRows(rows));
      }
      // "Select all" can exceed the host-parameter limit on a long history.
      for (const batch of chunkArray(ids, MAX_SQL_PARAM_BATCH)) {
        await db.delete(transactions).where(inArray(transactions.id, batch)).run();
      }
      return candidates.length > 0 ? releasedPhotoUris(db, candidates) : [];
    });
    if (released.length > 0) await deletePhotoUris(released);
  },

  async deleteAllTransactions(): Promise<void> {
    const released = await withTransaction(async (db) => {
      const candidates = photoUrisFromRows(
        await db.select({ photo: transactions.photo }).from(transactions).all(),
      );
      await db.delete(transactions).run();
      return candidates.length > 0 ? releasedPhotoUris(db, candidates) : [];
    });
    if (released.length > 0) await deletePhotoUris(released);
  },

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

  async updateComment(oldComment: string, newComment: string): Promise<number> {
    const db = await getDrizzle();
    const result = await db
      .update(transactions)
      .set({ description: newComment.trim(), updated_at: DB_NOW })
      .where(sql`TRIM(${transactions.description}) = ${oldComment.trim()}`)
      .run();
    return runResultOf(result).changes;
  },

  async deleteComment(comment: string): Promise<number> {
    const db = await getDrizzle();
    const result = await db
      .update(transactions)
      .set({ description: null, updated_at: DB_NOW })
      .where(sql`TRIM(${transactions.description}) = ${comment.trim()}`)
      .run();
    return runResultOf(result).changes;
  },

  async deleteComments(comments: string[]): Promise<number> {
    if (comments.length === 0) return 0;
    const db = await getDrizzle();
    const result = await db
      .update(transactions)
      .set({ description: null, updated_at: DB_NOW })
      .where(sql`TRIM(${transactions.description}) IN ${comments.map(c => c.trim())}`)
      .run();
    return runResultOf(result).changes;
  },

  async createWithTags(
    data: Omit<Transaction, 'id' | 'created_at' | 'updated_at'>,
    tagIds: number[],
  ): Promise<Transaction> {
    return await withTransaction(async (db) => {
      const created = await transactionWrites.create(data);
      if (tagIds.length > 0) {
        await db
          .insert(transactionTags)
          .values(tagIds.map(tagId => ({ transaction_id: created.id, tag_id: tagId })))
          .run();
      }
      return created;
    });
  },

  async updateWithTags(
    id: number,
    data: Partial<Omit<Transaction, 'id' | 'created_at' | 'updated_at'>>,
    tagIds: number[],
  ): Promise<void> {
    const released = await withTransaction(async (db) => {
      const candidates = await applyTransactionUpdate(db, id, data);
      await db.delete(transactionTags).where(eq(transactionTags.transaction_id, id)).run();
      if (tagIds.length > 0) {
        await db
          .insert(transactionTags)
          .values(tagIds.map(tagId => ({ transaction_id: id, tag_id: tagId })))
          .run();
      }
      return candidates.length > 0 ? releasedPhotoUris(db, candidates) : [];
    });
    if (released.length > 0) await deletePhotoUris(released);
  },
};

export const transactionWrites = serializeWrites(transactionWritesBase, ['updateComment', 'deleteComment', 'deleteComments']);
