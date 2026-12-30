import {
  eq,
  gte,
  inArray,
  isNotNull,
  isNull,
  lte,
  notExists,
  or,
  sql,
  type SQL,
} from 'drizzle-orm';
import type { AnySQLiteColumn } from 'drizzle-orm/sqlite-core';
import { getDrizzle, type DrizzleDb } from '../drizzle/engine';
import { transactions, transactionTags } from '../drizzle/schema';
import {
  type TransactionType,
  type SortBy,
  type SortDirection,
  type RecurringView,
  RECURRING_VIEWS,
} from '../../constants/types';
import { UNTAGGED_ID } from '../helpers';
import { dbDayEnd, dbDayStart } from '../../utils/dbDates';

export interface TransactionFilters {
  account_id?: number;
  category_id?: number;
  category_ids?: number[];
  type?: TransactionType;
  start_date?: string;
  end_date?: string;
  tagIds?: number[];
  /** Recurring-generated rows, one-time rows, or both (default). */
  recurring_view?: RecurringView;
  /** Server-side sort; the list screens keep their own preference. */
  sortBy?: SortBy;
  sortDirection?: SortDirection;
  /** Page size / position; omitted means "everything". */
  limit?: number;
  offset?: number;
}

export async function countByGroup(column: AnySQLiteColumn, ids: number[]): Promise<Record<number, number>> {
  if (ids.length === 0) return {};
  const db = await getDrizzle();
  const rows = await db
    .select({ groupId: column, count: sql<number>`COUNT(*)` })
    .from(transactions)
    .where(inArray(column, ids))
    .groupBy(column)
    .all();
  const map: Record<number, number> = {};
  for (const row of rows) map[Number(row.groupId)] = row.count;
  return map;
}

export function tagFilterCondition(db: DrizzleDb, tagIds: number[] | undefined): SQL | undefined {
  if (!tagIds || tagIds.length === 0) return undefined;
  const hasUntagged = tagIds.includes(UNTAGGED_ID);
  const regularIds = tagIds.filter(id => id !== UNTAGGED_ID);

  if (hasUntagged && regularIds.length > 0) {
    return or(
      inArray(
        transactions.id,
        db
          .select({ transaction_id: transactionTags.transaction_id })
          .from(transactionTags)
          .where(inArray(transactionTags.tag_id, regularIds)),
      ),
      notExists(
        db
          .select({ one: sql`1` })
          .from(transactionTags)
          .where(eq(transactionTags.transaction_id, transactions.id)),
      ),
    );
  }
  if (hasUntagged) {
    return notExists(
      db
        .select({ one: sql`1` })
        .from(transactionTags)
        .where(eq(transactionTags.transaction_id, transactions.id)),
    );
  }
  return inArray(
    transactions.id,
    db
      .select({ transaction_id: transactionTags.transaction_id })
      .from(transactionTags)
      .where(inArray(transactionTags.tag_id, regularIds)),
  );
}

export function buildTransactionConditions(db: DrizzleDb, filters: TransactionFilters): SQL[] {
  const conditions: SQL[] = [];

  if (filters.account_id !== undefined) {
    conditions.push(eq(transactions.account_id, filters.account_id));
  }
  if (filters.category_id !== undefined) {
    conditions.push(eq(transactions.category_id, filters.category_id));
  }
  if (filters.category_ids && filters.category_ids.length > 0) {
    conditions.push(inArray(transactions.category_id, filters.category_ids));
  }
  if (filters.type !== undefined) {
    conditions.push(eq(transactions.type, filters.type));
  }
  if (filters.start_date !== undefined) {
    conditions.push(gte(transactions.date, dbDayStart(filters.start_date)));
  }
  if (filters.end_date !== undefined) {
    conditions.push(lte(transactions.date, dbDayEnd(filters.end_date)));
  }
  if (filters.recurring_view === RECURRING_VIEWS.recurring) {
    conditions.push(isNotNull(transactions.recurring_rule_id));
  } else if (filters.recurring_view === RECURRING_VIEWS.oneTime) {
    conditions.push(isNull(transactions.recurring_rule_id));
  }
  if (filters.tagIds && filters.tagIds.length > 0) {
    const tagCondition = tagFilterCondition(db, filters.tagIds);
    if (tagCondition) conditions.push(tagCondition);
  }

  return conditions;
}
