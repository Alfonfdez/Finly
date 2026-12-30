import { eq, inArray, isNotNull, sql } from 'drizzle-orm';
import { DB_NOW } from '../drizzle/timestamps';
import { getDrizzle, withTransaction } from '../drizzle/engine';
import { transactionTags, transactions } from '../drizzle/schema';
import { runResultOf } from '../drizzle/proxy';
import type { Transaction } from '../types';
import { dbTimestamp } from '../../utils/dbDates';
import { chunkArray } from '../../utils/chunks';
import { MAX_SQL_PARAM_BATCH } from '../../constants/types';
import { collectTransactionPhotos, collectAllTransactionPhotos, deleteUnreferencedPhotoUris } from '../photoCleanup';
import { parsePhotos, serializePhotos } from '../../utils/photoData';
import { serializeWrites } from '../transactionQueue';
import { pickDefined } from './repoHelpers';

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
    const db = await getDrizzle();
    const set = pickDefined(data, [
      'account_id',
      'category_id',
      'type',
      'amount',
      'description',
      'photo',
      'date',
    ]);
    if (Object.keys(set).length === 0) return;
    await db
      .update(transactions)
      .set({ ...set, updated_at: DB_NOW })
      .where(eq(transactions.id, id))
      .run();
  },

  async delete(id: number): Promise<void> {
    const uris = await collectTransactionPhotos('id', id);
    await withTransaction(async (db) => {
      await db.delete(transactions).where(eq(transactions.id, id)).run();
    });
    await deleteUnreferencedPhotoUris(uris);
  },

  async deleteMany(ids: number[]): Promise<void> {
    if (ids.length === 0) return;
    const uris = await collectTransactionPhotos('id', ...ids);
    await withTransaction(async (db) => {
      // "Select all" can exceed the host-parameter limit on a long history.
      for (const batch of chunkArray(ids, MAX_SQL_PARAM_BATCH)) {
        await db.delete(transactions).where(inArray(transactions.id, batch)).run();
      }
    });
    await deleteUnreferencedPhotoUris(uris);
  },

  async deleteAllTransactions(): Promise<void> {
    const uris = await collectAllTransactionPhotos();
    await withTransaction(async (db) => {
      await db.delete(transactions).run();
    });
    await deleteUnreferencedPhotoUris(uris);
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
    });
    const releasedUris = [...released];
    if ((options.deleteFiles ?? true) && releasedUris.length > 0) {
      await deleteUnreferencedPhotoUris(releasedUris);
    }
    return { refsRemoved, releasedUris };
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
    const oldPhotos = await collectTransactionPhotos('id', id);
    await withTransaction(async (db) => {
      await transactionWrites.update(id, data);
      await db.delete(transactionTags).where(eq(transactionTags.transaction_id, id)).run();
      if (tagIds.length > 0) {
        await db
          .insert(transactionTags)
          .values(tagIds.map(tagId => ({ transaction_id: id, tag_id: tagId })))
          .run();
      }
    });
    await deleteUnreferencedPhotoUris(oldPhotos);
  },
};

export const transactionWrites = serializeWrites(transactionWritesBase, ['updateComment', 'deleteComment', 'deleteComments']);
