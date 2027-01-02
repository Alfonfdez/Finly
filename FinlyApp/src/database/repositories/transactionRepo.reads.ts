import { and, asc, desc, eq, inArray, isNotNull, ne } from 'drizzle-orm';
import { getDrizzle } from '../drizzle/engine';
import { tags, transactionTags, transactions } from '../drizzle/schema';
import type { Transaction } from '../types';
import { SORT_DIRECTIONS, SORT_BY, MAX_SQL_PARAM_BATCH } from '../../constants/types';
import { transactionSchema } from '../schemas';
import { parseRowOrNull, parseRows } from '../validate';
import { chunkArray } from '../../utils/chunks';
import { buildTransactionConditions, type TransactionFilters } from './transactionRepo.filters';
import { transactionCountReads } from './transactionRepo.counts';
import { transactionStatsReads } from './transactionRepo.stats';
import { transactionCommentReads } from './transactionRepo.comments';

export type { TransactionFilters } from './transactionRepo.filters';
export type { CategoryTotals } from './transactionRepo.stats';
export type { CommentUsage } from './transactionRepo.comments';

export const transactionReads = {
  async list(filters: TransactionFilters = {}): Promise<Transaction[]> {
    const db = await getDrizzle();
    const direction = filters.sortDirection === SORT_DIRECTIONS.asc ? asc : desc;
    const sortColumn = filters.sortBy === SORT_BY.amount ? transactions.amount : transactions.date;

    const rows = await db
      .select()
      .from(transactions)
      .where(and(...buildTransactionConditions(db, filters)))
      // `id` breaks ties so limit/offset pages never overlap or skip a row.
      .orderBy(direction(sortColumn), direction(transactions.id))
      .limit(filters.limit ?? -1)
      .offset(filters.offset ?? 0)
      .all();
    return parseRows(transactionSchema, 'transactions', rows);
  },

  async getById(id: number): Promise<Transaction | null> {
    const db = await getDrizzle();
    const row = await db.select().from(transactions).where(eq(transactions.id, id)).get();
    return parseRowOrNull(transactionSchema, 'transactions', row);
  },

  /** Transactions that carry a non-empty photo field, newest first. */
  async listWithPhotos(): Promise<Transaction[]> {
    const db = await getDrizzle();
    const rows = await db
      .select()
      .from(transactions)
      .where(and(isNotNull(transactions.photo), ne(transactions.photo, '')))
      .orderBy(desc(transactions.date), desc(transactions.id))
      .all();
    return parseRows(transactionSchema, 'transactions', rows);
  },

  async getTagsByTransactionId(transactionId: number): Promise<number[]> {
    const db = await getDrizzle();
    const rows = await db
      .select({ tag_id: transactionTags.tag_id })
      .from(transactionTags)
      .where(eq(transactionTags.transaction_id, transactionId))
      .all();
    return rows.map(r => r.tag_id);
  },

  async getTagsByTransactionIds(transactionIds: number[]): Promise<{ transaction_id: number; tag_id: number; name: string }[]> {
    if (transactionIds.length === 0) return [];
    const db = await getDrizzle();
    const links: { transaction_id: number; tag_id: number; name: string }[] = [];
    // SQLite caps host parameters, so a long history must be looked up in batches.
    for (const batch of chunkArray(transactionIds, MAX_SQL_PARAM_BATCH)) {
      const rows = await db
        .select({
          transaction_id: transactionTags.transaction_id,
          tag_id: transactionTags.tag_id,
          name: tags.name,
        })
        .from(transactionTags)
        .innerJoin(tags, eq(tags.id, transactionTags.tag_id))
        .where(inArray(transactionTags.transaction_id, batch))
        // Stable baseline: presentation re-sorts tags by the user's saved order.
        .orderBy(asc(transactionTags.transaction_id), asc(transactionTags.tag_id))
        .all();
      links.push(...rows);
    }
    return links;
  },

  ...transactionStatsReads,
  ...transactionCountReads,
  ...transactionCommentReads,
};
