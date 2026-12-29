import { and, asc, eq, inArray, isNull, lte, or, sql } from 'drizzle-orm';
import { DB_NOW } from '../drizzle/timestamps';
import { getDrizzle, withTransaction, type DrizzleDb } from '../drizzle/engine';
import { recurringRules, recurringRuleTags } from '../drizzle/schema';
import { runResultOf } from '../drizzle/proxy';
import type { RecurringRule } from '../types';
import { recurringRuleSchema } from '../schemas';
import { parseRowOrNull, parseRows } from '../validate';
import { dbTimestamp } from '../../utils/dbDates';
import { RULE_ACTIVE, RULE_INACTIVE } from '../../constants/types';
import { serializeWrites } from '../transactionQueue';
import { pickDefined } from './repoHelpers';
import { recurringOccurrenceMethods } from './recurringOccurrenceRepo';
import type { RecurringRuleInput } from './recurringRepo.types';

export type { GeneratedTransactionPatch, GeneratedTransactionScope, RecurringRuleInput } from './recurringRepo.types';

/**
 * Columns `updateWithTags` may write: the rule fields owned by the edit form.
 * `user_id` (and the generated `id`/timestamps) stay out on purpose.
 */
const WRITABLE_RULE_COLUMNS = [
  'name',
  'type',
  'account_id',
  'category_id',
  'amount',
  'description',
  'frequency',
  'interval',
  'weekday',
  'day_of_month',
  'month',
  'start_date',
  'end_date',
  'next_due',
  'active',
  'skipped_from',
] as const satisfies readonly (keyof RecurringRuleInput)[];

/** Write selected rule columns (never tags) and bump `updated_at`. */
async function writeRuleFields(
  id: number,
  patch: { active?: number; next_due?: string; skipped_from?: string | null },
): Promise<void> {
  const db = await getDrizzle();
  await db
    .update(recurringRules)
    .set({ ...patch, updated_at: DB_NOW })
    .where(eq(recurringRules.id, id))
    .run();
}

const recurringRepoBase = {
  async list(userId: number): Promise<RecurringRule[]> {
    const db = await getDrizzle();
    const rows = await db
      .select()
      .from(recurringRules)
      .where(eq(recurringRules.user_id, userId))
      .orderBy(asc(recurringRules.next_due), asc(recurringRules.id))
      .all();
    return parseRows(recurringRuleSchema, 'recurring_rules', rows);
  },

  async getById(id: number): Promise<RecurringRule | null> {
    const db = await getDrizzle();
    const row = await db.select().from(recurringRules).where(eq(recurringRules.id, id)).get();
    return parseRowOrNull(recurringRuleSchema, 'recurring_rules', row);
  },

  async listDue(today: string): Promise<RecurringRule[]> {
    const db = await getDrizzle();
    const rows = await db
      .select()
      .from(recurringRules)
      .where(
        and(
          eq(recurringRules.active, RULE_ACTIVE),
          lte(recurringRules.next_due, today),
          // Ended rules (cursor past the end date) can never generate again.
          or(isNull(recurringRules.end_date), lte(recurringRules.next_due, recurringRules.end_date)),
        ),
      )
      .orderBy(asc(recurringRules.next_due), asc(recurringRules.id))
      .all();
    return parseRows(recurringRuleSchema, 'recurring_rules', rows);
  },

  async getTagIds(ruleId: number): Promise<number[]> {
    const db = await getDrizzle();
    const rows = await db
      .select({ tag_id: recurringRuleTags.tag_id })
      .from(recurringRuleTags)
      .where(eq(recurringRuleTags.rule_id, ruleId))
      .all();
    return rows.map(r => r.tag_id);
  },

  /** Number of rules per category id (used by the category delete confirmation). */
  async countByCategoryIds(categoryIds: number[]): Promise<Record<number, number>> {
    if (categoryIds.length === 0) return {};
    const db = await getDrizzle();
    const rows = await db
      .select({ category_id: recurringRules.category_id, count: sql<number>`count(*)` })
      .from(recurringRules)
      .where(inArray(recurringRules.category_id, categoryIds))
      .groupBy(recurringRules.category_id)
      .all();
    const map: Record<number, number> = {};
    for (const row of rows) map[row.category_id] = Number(row.count);
    return map;
  },

  async createWithTags(data: RecurringRuleInput, tagIds: number[], tx?: DrizzleDb): Promise<RecurringRule> {
    const skippedFrom = data.skipped_from ?? null;
    const run = async (db: DrizzleDb) => {
      const result = await db.insert(recurringRules).values({ ...data, skipped_from: skippedFrom }).run();
      const id = runResultOf(result).lastInsertRowId;
      if (tagIds.length > 0) {
        await db
          .insert(recurringRuleTags)
          .values(tagIds.map(tagId => ({ rule_id: id, tag_id: tagId })))
          .run();
      }
      return { ...data, skipped_from: skippedFrom, id, created_at: dbTimestamp(), updated_at: null };
    };
    return tx ? run(tx) : withTransaction(run);
  },

  async updateWithTags(id: number, data: Partial<RecurringRuleInput>, tagIds: number[], tx?: DrizzleDb): Promise<void> {
    const run = async (db: DrizzleDb) => {
      // Only the columns the edit form owns: an allowlist keeps a stray field (e.g.
      // `user_id`) from being written through the spread of a partial input.
      const set = pickDefined(data, WRITABLE_RULE_COLUMNS);
      if (Object.keys(set).length > 0) {
        await db
          .update(recurringRules)
          .set({ ...set, updated_at: DB_NOW })
          .where(eq(recurringRules.id, id))
          .run();
      }
      await db.delete(recurringRuleTags).where(eq(recurringRuleTags.rule_id, id)).run();
      if (tagIds.length > 0) {
        await db
          .insert(recurringRuleTags)
          .values(tagIds.map(tagId => ({ rule_id: id, tag_id: tagId })))
          .run();
      }
    };
    await (tx ? run(tx) : withTransaction(run));
  },

  async setActive(id: number, active: boolean): Promise<void> {
    return writeRuleFields(id, { active: active ? RULE_ACTIVE : RULE_INACTIVE });
  },

  /**
   * Reactivate a paused rule and jump its cursor forward (skips the pause window).
   * When the cursor actually moves, the recorded recoverable skip is dropped: a
   * back-fill from it would also fill the pause window, which stays skipped forever.
   * Called inside the resume transaction, so it is intentionally not wrapped by
   * `serializeWrites` (that would queue behind the open transaction).
   */
  async reactivate(id: number, nextDue: string, clearSkippedFrom = false): Promise<void> {
    return writeRuleFields(id, {
      active: RULE_ACTIVE,
      next_due: nextDue,
      ...(clearSkippedFrom ? { skipped_from: null } : {}),
    });
  },

  async updateNextDue(id: number, nextDue: string): Promise<void> {
    return writeRuleFields(id, { next_due: nextDue });
  },

  async remove(id: number): Promise<void> {
    const db = await getDrizzle();
    await db.delete(recurringRules).where(eq(recurringRules.id, id)).run();
  },

  /** Deletes rules by id; their generated transactions are kept (FK SET NULL). */
  async deleteMany(ids: number[]): Promise<void> {
    if (ids.length === 0) return;
    const db = await getDrizzle();
    await db.delete(recurringRules).where(inArray(recurringRules.id, ids)).run();
  },

  ...recurringOccurrenceMethods,
};

export const recurringRepo = serializeWrites(recurringRepoBase, ['setActive', 'remove', 'deleteMany']);
