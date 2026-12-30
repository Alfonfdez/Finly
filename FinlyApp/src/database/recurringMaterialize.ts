import { withTransaction } from './drizzle/engine';
import { recurringRepo } from './repositories/recurringRepo';
import { MAX_CATCH_UP_OCCURRENCES, listDueOccurrences } from '../utils/recurrence';
import { todayDateOnly } from '../utils/dateMath';
import type { RecurringRule } from './types';
import { runExclusiveRecurring } from './recurringQueue';

/**
 * Catch up one rule inside an already open transaction (no transaction of its own).
 * The existing occurrence dates are fetched once, so a long catch-up costs one
 * query instead of one per occurrence; the unique occurrence index stays as the
 * last line of defence.
 */
export async function materializeRuleInRun(rule: RecurringRule, today: string): Promise<number> {
  const [tagIds, existingDates] = await Promise.all([
    recurringRepo.getTagIds(rule.id),
    recurringRepo.listOccurrenceDates(rule.id),
  ]);
  const existing = new Set(existingDates);
  const { occurrences, nextDue } = listDueOccurrences(
    rule,
    rule.next_due,
    today,
    MAX_CATCH_UP_OCCURRENCES,
  );

  let created = 0;
  for (const occurrence of occurrences) {
    if (existing.has(occurrence)) continue;
    await recurringRepo.insertOccurrence(rule, occurrence, tagIds);
    created += 1;
  }
  if (nextDue !== rule.next_due) {
    await recurringRepo.updateNextDue(rule.id, nextDue);
  }
  return created;
}

/** Reconcile every due rule inside an already open transaction (no transaction of its own). */
export async function materializeDueInTransaction(now: Date): Promise<number> {
  const today = todayDateOnly(now);
  let created = 0;
  const rules = await recurringRepo.listDue(today);
  for (const rule of rules) {
    created += await materializeRuleInRun(rule, today);
  }
  return created;
}

/** Reconcile every due rule in one transaction (the "single DB transaction" run). */
async function materializeDueCore(now: Date): Promise<number> {
  let created = 0;
  await withTransaction(async () => {
    created = await materializeDueInTransaction(now);
  });
  return created;
}

/**
 * Materialize every due occurrence for all active recurring rules.
 *
 * Runs on app start, on foreground and on the midnight timer. Runs are serialized,
 * so overlapping triggers can never interleave their cursors, and the whole run
 * happens inside one transaction. Safe to call repeatedly: the unique occurrence
 * index plus the already-generated date set make it idempotent. The list is bounded
 * per rule to avoid runaway generation.
 *
 * @returns the number of transactions created in this run.
 */
export function materializeDueRecurring(now: Date = new Date()): Promise<number> {
  return runExclusiveRecurring(() => materializeDueCore(now));
}
