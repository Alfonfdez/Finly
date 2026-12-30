import { withTransaction } from './drizzle/engine';
import { recurringRepo, type RecurringRuleInput } from './repositories/recurringRepo';
import { runExclusiveRecurring } from './recurringQueue';
import { materializeDueInTransaction } from './recurringMaterialize';
import { buildRecurrenceSchedule } from '../utils/recurrence';
import { planEdit, ruleEditCursorForEdit } from '../utils/recurrenceEdit';
import { fromDateOnly, todayDateOnly } from '../utils/dateMath';
import { datePart } from '../utils/dbDates';
import { assertValidRecurringRule, InvalidRecurringRuleError } from '../utils/recurringRuleValidation';
import { RECURRENCE_SCOPES, RECURRING_RULE_ERRORS, RULE_ACTIVE, type RecurrenceScope, type RecurrenceSpec } from '../constants/types';
import type { RecurringRule } from './types';

export type RecurringEditRecurrence = RecurrenceSpec;

export interface RecurringEditPastPatch {
  account_id: number;
  category_id: number;
  amount: number;
  description: string | null;
  type: RecurringRule['type'];
}

export interface RecurringEditParams {
  ruleId: number;
  updated: Partial<RecurringRuleInput>;
  recurrence: RecurringEditRecurrence;
  scope: RecurrenceScope;
  pastPatch: RecurringEditPastPatch;
  tagIds: number[];
  now?: Date;
}

/**
 * Apply an edit to a recurring rule.
 *
 * Reconciles the old schedule first (so everything due exists with the old
 * values), then rewrites the rule and reconciles again so the change takes
 * effect immediately. Scope controls the cursor:
 * - `future`          → next occurrence on/after today (occurrences missed since
 *                       the rule's cursor are skipped; past generated unchanged).
 * - `futureAndPast`   → next occurrence on/after the rule's cursor (the missed
 *                       window is back-filled) and every already-generated
 *                       transaction is bulk-updated.
 *
 * The whole edit is serialized with the reconciliation runs, so a foreground
 * catch-up can never interleave its cursor reads with these writes.
 *
 * @returns the number of transactions created by the second reconciliation.
 */
export function saveRecurringRuleEdit(params: RecurringEditParams): Promise<number> {
  const { ruleId, updated, recurrence, scope, pastPatch, tagIds } = params;

  return runExclusiveRecurring(async () => {
    const now = params.now ?? new Date();
    const today = todayDateOnly(now);

    // One transaction for the whole edit: the pre-catch-up, the rule update, the
    // post-update catch-up and the past patch either all apply or none do.
    return withTransaction(async (db) => {
      await materializeDueInTransaction(now);

      const current = await recurringRepo.getById(ruleId);
      if (!current) return 0;

      const startDate = datePart(updated.start_date ?? current.start_date);
      const schedule = buildRecurrenceSchedule(fromDateOnly(startDate), recurrence.frequency, recurrence.interval, recurrence.endDate, recurrence.lastDay);

      assertValidRecurringRule({
        name: updated.name ?? current.name,
        startDate: schedule.start_date,
        endDate: recurrence.endDate,
        interval: recurrence.interval,
      });

      // Mirror the form: occurrences that already exist do not count against the cap.
      const existingOccurrences = new Set(await recurringRepo.listOccurrenceDates(ruleId));
      const plan = planEdit({
        schedule,
        previousSchedule: current,
        cursor: ruleEditCursorForEdit(current, schedule, existingOccurrences.size > 0),
        scope,
        today,
        skippedFrom: current.skipped_from,
        existingOccurrences,
        ruleActive: current.active === RULE_ACTIVE,
      });

      // Same guard as creation: an edit that would have to generate more than one run
      // can hold is refused before anything is written (the reconciliation above only
      // materializes what was already due).
      if (plan.preview.truncated) {
        throw new InvalidRecurringRuleError(RECURRING_RULE_ERRORS.tooManyOccurrences);
      }

      await recurringRepo.updateWithTags(
        ruleId,
        { ...updated, ...schedule, next_due: plan.nextDue, skipped_from: plan.skippedFrom },
        tagIds,
        db,
      );

      const created = await materializeDueInTransaction(now);

      if (scope === RECURRENCE_SCOPES.futureAndPast) {
        await recurringRepo.updateGeneratedTransactions(ruleId, { ...pastPatch, tagIds }, db, {
          startDate: schedule.start_date,
          endDate: schedule.end_date,
        });
      }

      return created;
    });
  });
}
