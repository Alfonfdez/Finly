import { and, eq, gte, inArray, isNotNull, lte, sql } from 'drizzle-orm';
import { DB_NOW } from '../drizzle/timestamps';
import { getDrizzle, withTransaction, type DrizzleDb } from '../drizzle/engine';
import { transactionTags, transactions } from '../drizzle/schema';
import { runResultOf } from '../drizzle/proxy';
import type { RecurringRule } from '../types';
import { chunkArray } from '../../utils/chunks';
import { dateOnlyToTimestamp } from '../../utils/dbDates';
import { MAX_SQL_INSERT_ROWS, MAX_SQL_PARAM_BATCH } from '../../constants/types';
import { pickDefined } from './repoHelpers';
import type { GeneratedTransactionPatch, GeneratedTransactionScope } from './recurringRepo.types';

export const recurringOccurrenceMethods = {
  /** Number of generated transactions per rule id. */
  async countOccurrencesByRuleIds(ruleIds: number[]): Promise<Map<number, number>> {
    if (ruleIds.length === 0) return new Map();
    const db = await getDrizzle();
    const rows = await db
      .select({ rule_id: transactions.recurring_rule_id, count: sql<number>`count(*)` })
      .from(transactions)
      .where(inArray(transactions.recurring_rule_id, ruleIds))
      .groupBy(transactions.recurring_rule_id)
      .all();
    return new Map(rows.map(r => [r.rule_id as number, Number(r.count)]));
  },

  async hasOccurrence(ruleId: number, date: string): Promise<boolean> {
    const db = await getDrizzle();
    const row = await db
      .select({ id: transactions.id })
      .from(transactions)
      .where(and(eq(transactions.recurring_rule_id, ruleId), eq(transactions.recurrence_date, date)))
      .get();
    return row !== undefined;
  },

  /** Scheduled dates this rule already generated a transaction for (indexed by rule). */
  async listOccurrenceDates(ruleId: number): Promise<string[]> {
    const db = await getDrizzle();
    const rows = await db
      .select({ date: transactions.recurrence_date })
      .from(transactions)
      .where(and(eq(transactions.recurring_rule_id, ruleId), isNotNull(transactions.recurrence_date)))
      .all();
    return rows.map(row => row.date as string);
  },

  /** Non-transactional: the service runs the whole catch-up inside one transaction. */
  async insertOccurrence(rule: RecurringRule, date: string, tagIds: number[]): Promise<void> {
    const db = await getDrizzle();
    const result = await db
      .insert(transactions)
      .values({
        account_id: rule.account_id,
        category_id: rule.category_id,
        type: rule.type,
        amount: rule.amount,
        description: rule.description,
        photo: null,
        date: dateOnlyToTimestamp(date),
        recurring_rule_id: rule.id,
        recurrence_date: date,
      })
      .run();
    const id = runResultOf(result).lastInsertRowId;
    if (tagIds.length > 0) {
      await db
        .insert(transactionTags)
        .values(tagIds.map(tagId => ({ transaction_id: id, tag_id: tagId })))
        .run();
    }
  },

  async updateGeneratedTransactions(ruleId: number, patch: GeneratedTransactionPatch, tx?: DrizzleDb, scope?: GeneratedTransactionScope): Promise<number> {
    const run = async (db: DrizzleDb): Promise<number> => {
      const set = pickDefined(patch, [
        'account_id',
        'category_id',
        'amount',
        'description',
        'type',
      ]);

      const where = scope
        ? and(
          eq(transactions.recurring_rule_id, ruleId),
          gte(transactions.recurrence_date, scope.startDate),
          scope.endDate != null ? lte(transactions.recurrence_date, scope.endDate) : undefined,
        )
        : eq(transactions.recurring_rule_id, ruleId);

      let changes = 0;
      // A tag-only rewrite still bumps `updated_at`, so an open modify form notices it.
      if (Object.keys(set).length > 0 || patch.tagIds) {
        const result = await db
          .update(transactions)
          .set({ ...set, updated_at: DB_NOW })
          .where(where)
          .run();
        changes = runResultOf(result).changes;
      }

      if (patch.tagIds) {
        const rows = await db
          .select({ id: transactions.id })
          .from(transactions)
          .where(where)
          .all();
        const ids = rows.map(r => r.id);
        if (ids.length > 0) {
          for (const batch of chunkArray(ids, MAX_SQL_PARAM_BATCH)) {
            await db.delete(transactionTags).where(inArray(transactionTags.transaction_id, batch)).run();
          }
          const tagIds = patch.tagIds;
          if (tagIds.length > 0) {
            const links = ids.flatMap(transactionId =>
              tagIds.map(tagId => ({ transaction_id: transactionId, tag_id: tagId })));
            for (const batch of chunkArray(links, MAX_SQL_INSERT_ROWS)) {
              await db.insert(transactionTags).values(batch).run();
            }
          }
        }
      }

      return changes;
    };
    return tx ? run(tx) : withTransaction(run);
  },
};
