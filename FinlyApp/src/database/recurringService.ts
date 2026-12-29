import { withTransaction } from './drizzle/engine';
import { recurringRepo } from './repositories/recurringRepo';
import { buildRecurrenceSchedule, isRecurrenceEnded, nextDueOnOrAfter } from '../utils/recurrence';
import { recurrencePreview } from '../utils/recurrenceEdit';
import { fromDateOnly, todayDateOnly } from '../utils/dateMath';
import { datePart } from '../utils/dbDates';
import { assertValidRecurringRule, InvalidRecurringRuleError } from '../utils/recurringRuleValidation';
import { RECURRING_RULE_ERRORS, RULE_ACTIVE, USER_ID } from '../constants/types';
import type { RecurringRule } from './types';
import { runExclusiveRecurring } from './recurringQueue';
import { materializeDueInTransaction, materializeRuleInRun } from './recurringMaterialize';

export { materializeDueRecurring } from './recurringMaterialize';
export {
  saveRecurringRuleEdit,
  type RecurringEditRecurrence,
  type RecurringEditPastPatch,
  type RecurringEditParams,
} from './recurringRuleEditService';

export interface CreateRecurringRuleParams {
  name: string;
  type: RecurringRule['type'];
  account_id: number;
  category_id: number;
  amount: number;
  description: string | null;
  /** The selected transaction date, used as the schedule anchor. */
  date: string;
  frequency: RecurringRule['frequency'];
  interval: number;
  endDate: string | null;
  /** Monthly/yearly: anchor on the last day of the month instead of the start day. */
  lastDay?: boolean;
  tagIds: number[];
  now?: Date;
}

/**
 * Create a recurring rule from a transaction-form draft and immediately
 * materialize any occurrence that is already due.
 *
 * @returns the number of transactions created by the initial reconciliation.
 */
export async function createRecurringRule(params: CreateRecurringRuleParams): Promise<number> {
  return runExclusiveRecurring(async () => {
    const schedule = buildRecurrenceSchedule(
      fromDateOnly(datePart(params.date)),
      params.frequency,
      params.interval,
      params.endDate,
      params.lastDay,
    );
    // Validate the schedule the rule actually gets: with the last-day anchor the
    // start can move to the month end, so the raw picked date is not enough.
    assertValidRecurringRule({
      name: params.name,
      startDate: schedule.start_date,
      endDate: params.endDate,
      interval: params.interval,
    });
    const now = params.now ?? new Date();
    // Refuse a backlog that would not finish in this run: every accepted rule must
    // catch up completely, so the cursor never stays in the past.
    if (recurrencePreview(schedule, { today: todayDateOnly(now) }).truncated) {
      throw new InvalidRecurringRuleError(RECURRING_RULE_ERRORS.tooManyOccurrences);
    }
    const nextDue = schedule.start_date;

    // One transaction: a failure while catching up must not leave a rule without
    // its due occurrences.
    return withTransaction(async (db) => {
      await recurringRepo.createWithTags(
        {
          user_id: USER_ID,
          name: params.name,
          type: params.type,
          account_id: params.account_id,
          category_id: params.category_id,
          amount: params.amount,
          description: params.description,
          ...schedule,
          next_due: nextDue,
          active: RULE_ACTIVE,
        },
        params.tagIds,
        db,
      );

      return materializeDueInTransaction(now);
    });
  });
}

/** Resume a paused rule (cursor jump + immediate catch-up), serialized with the runs. */
async function resumeCore(ruleId: number, now: Date): Promise<number> {
  const today = todayDateOnly(now);

  // Reactivation and the immediate catch-up must be one write: if generation
  // fails, the rule stays paused instead of becoming active with a stale cursor.
  return withTransaction(async () => {
    const rule = await recurringRepo.getById(ruleId);
    if (!rule || rule.active === RULE_ACTIVE) return 0;

    // A finished rule has no occurrence left within its end date - refuse to
    // reactivate it (the toggle for such a rule is disabled in the UI).
    if (isRecurrenceEnded(rule, rule.next_due, today)) return 0;

    const nextDue = rule.next_due < today ? nextDueOnOrAfter(rule, today) : rule.next_due;

    // The pause window stays skipped forever, so a recovered-skip record from before
    // the pause can no longer be back-filled faithfully - drop it when the cursor moves.
    await recurringRepo.reactivate(ruleId, nextDue, nextDue !== rule.next_due);

    // Materialize only this rule (its cursor is now on/after today); any other
    // overdue rules are caught up by the app-start/foreground/midnight runs.
    const resumed = await recurringRepo.getById(ruleId);
    return resumed ? materializeRuleInRun(resumed, today) : 0;
  });
}

/**
 * Resume a paused rule. Occurrences missed while paused are intentionally NOT
 * created: the cursor jumps to the first occurrence on/after today, then the
 * current/next occurrence is materialized immediately.
 *
 * @returns the number of transactions created by the immediate reconciliation.
 */
export function resumeRecurringRule(ruleId: number, now: Date = new Date()): Promise<number> {
  return runExclusiveRecurring(() => resumeCore(ruleId, now));
}

/**
 * Pause or resume a rule from the Recurring screen toggle. Pausing only clears
 * the active flag; resuming skips the paused window (see {@link resumeRecurringRule}).
 *
 * @returns the number of transactions created (resume only).
 */
export function setRecurringRuleActive(ruleId: number, active: boolean, now: Date = new Date()): Promise<number> {
  if (!active) {
    return runExclusiveRecurring(async () => {
      await recurringRepo.setActive(ruleId, false);
      return 0;
    });
  }
  return resumeRecurringRule(ruleId, now);
}
