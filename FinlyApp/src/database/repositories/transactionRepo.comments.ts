import { and, isNotNull, sql } from 'drizzle-orm';
import { getDrizzle } from '../drizzle/engine';
import { transactions } from '../drizzle/schema';
import { MAX_SUGGESTIONS } from '../../constants/types';
import { escapeLikePattern } from '../../utils/search';

export interface CommentUsage {
  description: string;
  count: number;
  /** Date of the most recent transaction using this comment. */
  lastUsed: string;
}

export const transactionCommentReads = {
  async searchComments(search: string): Promise<string[]> {
    const db = await getDrizzle();
    const term = search.trim();
    if (!term) return [];
    const escaped = escapeLikePattern(term);
    const results = await db
      .selectDistinct({
        description: sql<string>`TRIM(${transactions.description})`,
      })
      .from(transactions)
      .where(
        and(
          isNotNull(transactions.description),
          sql`TRIM(${transactions.description}) <> ''`,
          sql`TRIM(${transactions.description}) LIKE ${`%${escaped}%`} ESCAPE '\\'`,
        ),
      )
      .orderBy(
        sql`CASE WHEN TRIM(${transactions.description}) LIKE ${`${escaped}%`} ESCAPE '\\' COLLATE NOCASE THEN 0 ELSE 1 END`,
        sql`${transactions.description} COLLATE NOCASE`,
      )
      .limit(MAX_SUGGESTIONS)
      .all();
    return results.map(r => r.description);
  },

  async getDistinctComments(): Promise<CommentUsage[]> {
    const db = await getDrizzle();
    return await db
      .select({
        description: sql<string>`TRIM(${transactions.description})`,
        count: sql<number>`COUNT(*)`,
        lastUsed: sql<string>`MAX(${transactions.date})`,
      })
      .from(transactions)
      .where(
        and(
          isNotNull(transactions.description),
          sql`TRIM(${transactions.description}) <> ''`,
        ),
      )
      .groupBy(sql`TRIM(${transactions.description})`)
      .orderBy(sql`${transactions.description} COLLATE NOCASE`)
      .all();
  },

  async countByDescription(comment: string): Promise<number> {
    const db = await getDrizzle();
    const row = await db
      .select({ count: sql<number>`COUNT(*)` })
      .from(transactions)
      .where(sql`TRIM(${transactions.description}) = ${comment.trim()}`)
      .get();
    return row?.count ?? 0;
  },
};
