import { and, eq, gte, inArray, lte, notExists, sql } from 'drizzle-orm';
import { getDrizzle } from '../drizzle/engine';
import { tags, transactionTags, transactions } from '../drizzle/schema';
import { type TransactionType, UNTAGGED_LABEL } from '../../constants/types';
import { UNTAGGED_ID } from '../helpers';
import { dbDayEnd, dbDayStart } from '../../utils/dbDates';
import {
  type TransactionFilters,
  buildTransactionConditions,
  tagFilterCondition,
} from './transactionRepo.filters';

interface CategoryTagBreakdown {
  tag_id: number;
  name: string;
  total: number;
}

/** Amount per category, split by transaction type (Home chart aggregate). */
export type CategoryTotals = Map<TransactionType, Map<number, number>>;

export const transactionStatsReads = {
  /** Signed total (income positive, expenses negative) of the filtered set. */
  async netByFilters(filters: TransactionFilters = {}): Promise<number> {
    const db = await getDrizzle();
    const row = await db
      .select({
        total: sql<number>`COALESCE(SUM(CASE WHEN ${transactions.type} = 'income' THEN ${transactions.amount} ELSE ${transactions.amount} * -1 END), 0)`,
      })
      .from(transactions)
      .where(and(...buildTransactionConditions(db, filters)))
      .get();
    return row?.total ?? 0;
  },

  /**
   * Amount per category for the Home window, split by type. The tag filter uses
   * subqueries (not a join), so a transaction with several tags is counted once.
   */
  async categoryTotals(
    accountId: number | null,
    startDate: string,
    endDate: string,
    tagIds?: number[],
  ): Promise<CategoryTotals> {
    const db = await getDrizzle();
    const rows = await db
      .select({
        type: transactions.type,
        categoryId: transactions.category_id,
        total: sql<number>`SUM(${transactions.amount})`,
      })
      .from(transactions)
      .where(and(
        accountId !== null ? eq(transactions.account_id, accountId) : undefined,
        gte(transactions.date, dbDayStart(startDate)),
        lte(transactions.date, dbDayEnd(endDate)),
        tagFilterCondition(db, tagIds),
      ))
      .groupBy(transactions.type, transactions.category_id)
      .all();

    const totals: CategoryTotals = new Map();
    for (const row of rows) {
      let byCategory = totals.get(row.type);
      if (!byCategory) {
        byCategory = new Map();
        totals.set(row.type, byCategory);
      }
      byCategory.set(Number(row.categoryId), row.total);
    }
    return totals;
  },

  async totalByPeriod(
    accountId: number | null,
    type: TransactionType,
    startDate: string,
    endDate: string,
  ): Promise<number> {
    const db = await getDrizzle();
    const row = await db
      .select({ total: sql<number>`COALESCE(SUM(${transactions.amount}), 0)` })
      .from(transactions)
      .where(
        and(
          accountId !== null ? eq(transactions.account_id, accountId) : undefined,
          eq(transactions.type, type),
          gte(transactions.date, dbDayStart(startDate)),
          lte(transactions.date, dbDayEnd(endDate)),
        ),
      )
      .get();
    return row?.total ?? 0;
  },

  async breakdownByCategoriesAndTags(
    accountId: number | null,
    categoryIds: number[],
    type: TransactionType,
    startDate: string,
    endDate: string,
    tagIds?: number[],
  ): Promise<Map<number, CategoryTagBreakdown[]>> {
    const db = await getDrizzle();
    const hasFilter = tagIds && tagIds.length > 0;
    const filterRegular = hasFilter ? tagIds.filter(id => id !== UNTAGGED_ID) : [];
    const filterUntagged = hasFilter ? tagIds.includes(UNTAGGED_ID) : false;

    const results = new Map<number, CategoryTagBreakdown[]>();

    if (!hasFilter || filterRegular.length > 0) {
      const tagged = await db
        .select({
          category_id: transactions.category_id,
          tag_id: transactionTags.tag_id,
          name: tags.name,
          total: sql<number>`SUM(${transactions.amount})`,
        })
        .from(transactions)
        .innerJoin(transactionTags, eq(transactionTags.transaction_id, transactions.id))
        .innerJoin(tags, eq(tags.id, transactionTags.tag_id))
        .where(
          and(
            inArray(transactions.category_id, categoryIds),
            eq(transactions.type, type),
            gte(transactions.date, dbDayStart(startDate)),
            lte(transactions.date, dbDayEnd(endDate)),
            filterRegular.length > 0 ? inArray(transactionTags.tag_id, filterRegular) : undefined,
            accountId !== null ? eq(transactions.account_id, accountId) : undefined,
          ),
        )
        .groupBy(transactions.category_id, transactionTags.tag_id)
        .all();
      for (const row of tagged) {
        const list = results.get(row.category_id) ?? [];
        list.push({ tag_id: row.tag_id, name: row.name, total: row.total });
        results.set(row.category_id, list);
      }
    }

    if (!hasFilter || filterUntagged) {
      const untagged = await db
        .select({
          category_id: transactions.category_id,
          tag_id: sql<number>`${UNTAGGED_ID}`,
          name: sql<string>`${sql.raw(`'${UNTAGGED_LABEL}'`)}`,
          total: sql<number>`COALESCE(SUM(${transactions.amount}), 0)`,
        })
        .from(transactions)
        .where(
          and(
            inArray(transactions.category_id, categoryIds),
            eq(transactions.type, type),
            gte(transactions.date, dbDayStart(startDate)),
            lte(transactions.date, dbDayEnd(endDate)),
            notExists(
              db
                .select({ one: sql`1` })
                .from(transactionTags)
                .where(eq(transactionTags.transaction_id, transactions.id)),
            ),
            accountId !== null ? eq(transactions.account_id, accountId) : undefined,
          ),
        )
        .groupBy(transactions.category_id)
        .having(sql`COALESCE(SUM(${transactions.amount}), 0) > 0`)
        .all();
      for (const row of untagged) {
        const list = results.get(row.category_id) ?? [];
        list.push({ tag_id: row.tag_id, name: row.name, total: row.total });
        results.set(row.category_id, list);
      }
    }

    return results;
  },
};
