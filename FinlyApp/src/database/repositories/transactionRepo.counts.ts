import { and, eq, gte, inArray, sql } from 'drizzle-orm';
import { getDrizzle } from '../drizzle/engine';
import { categories, transactionTags, transactions } from '../drizzle/schema';
import type { TransactionType } from '../../constants/types';
import { dbDayStart } from '../../utils/dbDates';
import { countByGroup } from './transactionRepo.filters';

interface CategoryUsageCount {
  id: number;
  name: string;
  icon: string;
  color: string;
  type: TransactionType;
  count: number;
}

export const transactionCountReads = {
  async countByCategoryIds(ids: number[]): Promise<number> {
    const map = await countByGroup(transactions.category_id, ids);
    return Object.values(map).reduce((sum, count) => sum + count, 0);
  },

  async countByCategoryIdsMap(ids: number[]): Promise<Record<number, number>> {
    return countByGroup(transactions.category_id, ids);
  },

  async countByAccountIdsMap(ids: number[]): Promise<Record<number, number>> {
    return countByGroup(transactions.account_id, ids);
  },

  /** Transactions per tag, from the `transaction_tags` junction (missing tags are absent). */
  async countByTagIdsMap(ids: number[]): Promise<Record<number, number>> {
    if (ids.length === 0) return {};
    const db = await getDrizzle();
    const rows = await db
      .select({ tagId: transactionTags.tag_id, count: sql<number>`COUNT(*)` })
      .from(transactionTags)
      .where(inArray(transactionTags.tag_id, ids))
      .groupBy(transactionTags.tag_id)
      .all();
    const map: Record<number, number> = {};
    for (const row of rows) map[Number(row.tagId)] = row.count;
    return map;
  },

  async getCategoryUsageCounts(
    userId: number,
    type: TransactionType,
    startDate: string,
    accountId: number,
  ): Promise<CategoryUsageCount[]> {
    const db = await getDrizzle();
    return (await db
      .select({
        id: categories.id,
        name: categories.name,
        icon: categories.icon,
        color: categories.color,
        type: categories.type,
        count: sql<number>`COALESCE(COUNT(${transactions.id}), 0)`,
      })
      .from(categories)
      .leftJoin(
        transactions,
        and(
          eq(transactions.category_id, categories.id),
          gte(transactions.date, dbDayStart(startDate)),
          eq(transactions.account_id, accountId),
          eq(transactions.type, type),
        ),
      )
      .where(and(eq(categories.user_id, userId), eq(categories.type, type)))
      .groupBy(categories.id)
      .orderBy(sql`COUNT(${transactions.id}) DESC, ${categories.name} COLLATE NOCASE ASC`)
      .all()) as CategoryUsageCount[];
  },
};
