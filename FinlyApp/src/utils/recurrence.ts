import { LAST_DAY_OF_MONTH, RECURRENCE_FREQUENCIES, RECURRING_STATUSES, RULE_ACTIVE, type RecurrenceFrequency, type RecurringStatus } from '../constants/types';
import { clampDay, daysBetween, fromDateOnly, getDaysInMonth, toDateOnly } from './dateMath';

export interface RecurrenceSchedule {
  frequency: RecurrenceFrequency;
  interval: number;
  weekday?: number | null;
  day_of_month?: number | null;
  month?: number | null;
  start_date: string;
  end_date?: string | null;
}

/**
 * Per-rule bound for one catch-up run. It is also the creation/edit guard: a rule
 * whose due backlog exceeds it is refused (the form blocks Save), so accepted rules
 * always finish in a single run and the cursor never stays in the past.
 * Daily: ~13.7 years, weekly: ~96 years, monthly: centuries.
 */
export const MAX_CATCH_UP_OCCURRENCES = 5000;

/** Safety bound for the schedule-probing loops (a schedule always advances monotonically). */
const MAX_SCHEDULE_PROBES = 10000;

/** Whether a `day_of_month` anchor means "the last day of the month". */
export function isLastDayAnchor(dayOfMonth: number | null | undefined): boolean {
  return dayOfMonth === LAST_DAY_OF_MONTH;
}

/**
 * Whether the "Last day of the month" checkbox is offered for this anchor.
 *
 * A last-day rule moves its first occurrence to the end of the start month, so a
 * user who wants that pattern simply starts it on a month-end date. The checkbox is
 * therefore only an **ambiguity resolver**, and it is offered only when the picked
 * date *is* that month's last day while "the Nth" and "the last day" still differ:
 * - monthly: Feb 28 (non-leap), Feb 29 (leap), 30 Apr/Jun/Sep/Nov — not the 31st,
 *   which already clamps to the last day of every month (identical schedule);
 * - yearly: 28 February of a **non-leap** year (29 Feb, 30 Apr/Jun/Sep/Nov and any
 *   31 are already last-day schedules).
 * See the decision table in `spec/features/028-recurring-transactions/1-spec.md` §4.
 */
export function lastDayAnchorUseful(frequency: RecurrenceFrequency, pickedDay: Date): boolean {
  const year = pickedDay.getFullYear();
  const month = pickedDay.getMonth() + 1;
  const day = pickedDay.getDate();
  if (frequency === RECURRENCE_FREQUENCIES.monthly) {
    return day === getDaysInMonth(year, month) && day !== LAST_DAY_OF_MONTH;
  }
  if (frequency === RECURRENCE_FREQUENCIES.yearly) {
    return month === 2 && day === 28 && getDaysInMonth(year, month) === 28;
  }
  return false;
}

export interface DayPatternGroup {
  /** Day the occurrence lands on. */
  day: number;
  /** Months (1-12) where it lands on that day. */
  months: number[];
}

export interface DayPattern {
  /** Groups ordered by day, descending. */
  groups: DayPatternGroup[];
  /** Day February lands on in a leap year, when it differs from the group's day. */
  leapDay: number | null;
}

/**
 * How a monthly/yearly schedule resolves day-by-day when the anchor doesn't exist
 * in every month (monthly 29/30/31 or last-day; yearly February). Returns `null`
 * when the occurrence day never varies, so no extra Summary line is needed.
 */
export function recurrenceDayPattern(schedule: RecurrenceSchedule): DayPattern | null {
  const anchorDay = schedule.day_of_month ?? fromDateOnly(schedule.start_date).getDate();
  const byDay = new Map<number, number[]>();
  let leapDay: number | null = null;

  if (schedule.frequency === RECURRENCE_FREQUENCIES.monthly) {
    for (let month = 1; month <= 12; month += 1) {
      const day = Math.min(anchorDay, month === 2 ? 28 : getDaysInMonth(2025, month));
      byDay.set(day, [...(byDay.get(day) ?? []), month]);
    }
    const februaryDay = Math.min(anchorDay, 28);
    const februaryLeapDay = Math.min(anchorDay, 29);
    if (februaryLeapDay !== februaryDay) leapDay = februaryLeapDay;
  } else if (schedule.frequency === RECURRENCE_FREQUENCIES.yearly) {
    const month = schedule.month ?? fromDateOnly(schedule.start_date).getMonth() + 1;
    if (month !== 2) return null;
    const nonLeapDay = Math.min(anchorDay, 28);
    byDay.set(nonLeapDay, [2]);
    if (Math.min(anchorDay, 29) !== nonLeapDay) leapDay = Math.min(anchorDay, 29);
  } else {
    return null;
  }

  if (byDay.size <= 1 && leapDay == null) return null;
  const groups = [...byDay.entries()]
    .map(([day, months]) => ({ day, months }))
    .sort((a, b) => b.day - a.day);
  return { groups, leapDay };
}

/**
 * Build a recurrence schedule anchored on a start day (single source of truth for
 * the anchor columns). When `lastDay` is set for a monthly/yearly rule, the anchor
 * becomes the 31st (which clamps to each month's last day) and the start moves to
 * the last day of the start month.
 */
export function buildRecurrenceSchedule(
  startDay: Date,
  frequency: RecurrenceFrequency,
  interval: number,
  endDate: string | Date | null = null,
  lastDay = false,
): RecurrenceSchedule & { weekday: number | null; day_of_month: number | null; month: number | null; end_date: string | null } {
  const monthlyOrYearly =
    frequency === RECURRENCE_FREQUENCIES.monthly || frequency === RECURRENCE_FREQUENCIES.yearly;
  const useLastDay = lastDay && monthlyOrYearly;
  const effectiveStart = useLastDay
    ? new Date(startDay.getFullYear(), startDay.getMonth(), getDaysInMonth(startDay.getFullYear(), startDay.getMonth() + 1))
    : startDay;
  return {
    frequency,
    interval,
    weekday: frequency === RECURRENCE_FREQUENCIES.weekly ? startDay.getDay() : null,
    day_of_month: useLastDay ? LAST_DAY_OF_MONTH : monthlyOrYearly ? startDay.getDate() : null,
    month: frequency === RECURRENCE_FREQUENCIES.yearly ? startDay.getMonth() + 1 : null,
    start_date: toDateOnly(effectiveStart),
    end_date: endDate == null ? null : typeof endDate === 'string' ? endDate : toDateOnly(endDate),
  };
}

export function advanceOccurrence(schedule: RecurrenceSchedule, from: string): string {
  const date = fromDateOnly(from);
  const interval = Math.max(1, Math.floor(schedule.interval) || 1);

  switch (schedule.frequency) {
    case RECURRENCE_FREQUENCIES.daily: {
      date.setDate(date.getDate() + interval);
      return toDateOnly(date);
    }
    case RECURRENCE_FREQUENCIES.weekly: {
      date.setDate(date.getDate() + interval * 7);
      return toDateOnly(date);
    }
    case RECURRENCE_FREQUENCIES.monthly: {
      const anchorDay = schedule.day_of_month ?? date.getDate();
      const monthCursor = new Date(date.getFullYear(), date.getMonth() + interval, 1);
      const day = clampDay(monthCursor.getFullYear(), monthCursor.getMonth(), anchorDay);
      return toDateOnly(new Date(monthCursor.getFullYear(), monthCursor.getMonth(), day));
    }
    case RECURRENCE_FREQUENCIES.yearly: {
      const anchorMonth = (schedule.month ?? date.getMonth() + 1) - 1;
      const anchorDay = schedule.day_of_month ?? date.getDate();
      const year = date.getFullYear() + interval;
      const day = clampDay(year, anchorMonth, anchorDay);
      return toDateOnly(new Date(year, anchorMonth, day));
    }
    default:
      return from;
  }
}

export interface CatchUpResult {
  occurrences: string[];
  nextDue: string;
  truncated: boolean;
}

/** First occurrence on or after `today` (used when a rule's schedule changes). */
export function nextDueOnOrAfter(schedule: RecurrenceSchedule, today: string): string {
  if (today <= schedule.start_date) return schedule.start_date;

  const interval = Math.max(1, Math.floor(schedule.interval) || 1);
  const start = fromDateOnly(schedule.start_date);
  // An ended schedule stops at its first occurrence past the end date (the probe
  // loop below breaks there), so the fast-forward must not jump beyond that point.
  const endDay = schedule.end_date ? fromDateOnly(schedule.end_date) : null;
  const endPlusOne = endDay ? toDateOnly(new Date(endDay.getFullYear(), endDay.getMonth(), endDay.getDate() + 1)) : null;
  const target = fromDateOnly(endPlusOne != null && endPlusOne < today ? endPlusOne : today);
  let cursor = schedule.start_date;

  if (schedule.frequency === RECURRENCE_FREQUENCIES.daily || schedule.frequency === RECURRENCE_FREQUENCIES.weekly) {
    // Daily/weekly never skip an occurrence: jump straight to the last slot on or
    // before the target in O(1) (a decades-old rule used to exhaust the probe guard).
    const stepDays = schedule.frequency === RECURRENCE_FREQUENCIES.daily ? interval : interval * 7;
    const steps = Math.max(0, Math.ceil(daysBetween(start, target) / stepDays));
    cursor = toDateOnly(new Date(start.getFullYear(), start.getMonth(), start.getDate() + steps * stepDays));
  } else if (schedule.day_of_month != null && (schedule.frequency === RECURRENCE_FREQUENCIES.monthly || schedule.month != null)) {
    // Monthly/yearly: jump to the last period boundary on or before the target, then
    // let the loop below resolve the anchor (31st/last-day clamping, 29 Feb).
    const periodMonths = schedule.frequency === RECURRENCE_FREQUENCIES.monthly ? interval : interval * 12;
    const monthsApart = (target.getFullYear() - start.getFullYear()) * 12 + (target.getMonth() - start.getMonth());
    const jumps = Math.max(0, Math.floor(monthsApart / periodMonths));
    if (jumps > 0) {
      if (schedule.frequency === RECURRENCE_FREQUENCIES.monthly) {
        const month = new Date(start.getFullYear(), start.getMonth() + jumps * periodMonths, 1);
        cursor = toDateOnly(new Date(month.getFullYear(), month.getMonth(), clampDay(month.getFullYear(), month.getMonth(), schedule.day_of_month)));
      } else {
        const monthIndex = (schedule.month ?? start.getMonth() + 1) - 1;
        const year = start.getFullYear() + jumps * interval;
        cursor = toDateOnly(new Date(year, monthIndex, clampDay(year, monthIndex, schedule.day_of_month)));
      }
    }
  }

  let guard = 0;
  while (cursor < today && guard < MAX_SCHEDULE_PROBES) {
    if (schedule.end_date && cursor > schedule.end_date) break;
    cursor = advanceOccurrence(schedule, cursor);
    guard += 1;
  }
  return cursor;
}

/**
 * The next occurrence a rule would generate from `nextDue`, ignoring a pause
 * freeze: if the cursor is already in the future it is used as-is, otherwise the
 * cursor advances to the first occurrence on/after `today`.
 */
export function nextEffectiveOccurrence(schedule: RecurrenceSchedule, nextDue: string, today: string): string {
  return nextDue >= today ? nextDue : nextDueOnOrAfter(schedule, today);
}

/**
 * A rule is ended when it has an end date and no occurrence remains on/after
 * `today` within it — i.e. resuming it could never generate anything. Covers both
 * active rules (cursor already jumped past the end date) and paused ones (frozen
 * cursor, checked from today).
 */
export function isRecurrenceEnded(schedule: RecurrenceSchedule, nextDue: string, today: string): boolean {
  if (schedule.end_date == null) return false;
  return nextEffectiveOccurrence(schedule, nextDue, today) > schedule.end_date;
}

/**
 * The rule's display/filter status: `ended` (no occurrence left within the end date —
 * it wins over the active flag, matching the row's label) or, otherwise, `active`/`paused`.
 */
export function recurringStatus(
  rule: RecurrenceSchedule & { active: number; next_due: string },
  today: string,
): RecurringStatus {
  if (isRecurrenceEnded(rule, rule.next_due, today)) return RECURRING_STATUSES.ended;
  return rule.active === RULE_ACTIVE ? RECURRING_STATUSES.active : RECURRING_STATUSES.paused;
}

/**
 * Whether a recorded skip window can still be back-filled by "Future + past":
 * it exists, starts on/before today, and is not past the (current) end date.
 */
export function isSkippedWindowRecoverable(
  skippedFrom: string | null | undefined,
  endDate: string | null | undefined,
  today: string,
): boolean {
  if (skippedFrom == null || skippedFrom > today) return false;
  return endDate == null || skippedFrom <= endDate;
}

export interface SkipWindow {
  /** First skipped occurrence. */
  from: string;
  /** First occurrence after the skipped window (the new cursor). */
  to: string;
  /** Number of occurrences in `[from, to)`. */
  count: number;
}

/**
 * Occurrences a "Future only" edit would skip: those the schedule has in
 * `[first on/after cursor, first on/after max(cursor, today))`, excluding dates
 * that already have a generated transaction. Returns `null` when nothing is
 * skipped (the cursor is already at/after the next occurrence).
 */
export function recurrenceSkipWindow(
  schedule: RecurrenceSchedule,
  cursor: string,
  today: string,
  existingOccurrences?: ReadonlySet<string>,
): SkipWindow | null {
  const from = nextDueOnOrAfter(schedule, cursor);
  const to = nextDueOnOrAfter(schedule, cursor > today ? cursor : today);
  if (from >= to) return null;
  let firstMissing: string | null = null;
  let count = 0;
  let c = from;
  while (c < to) {
    if (!existingOccurrences?.has(c)) {
      firstMissing ??= c;
      count += 1;
    }
    c = advanceOccurrence(schedule, c);
  }
  return firstMissing == null ? null : { from: firstMissing, to, count };
}

/** True when a rule has never generated or skipped an occurrence (its cursor still equals its start). */
export function isRuleUnmaterialized(rule: { next_due: string; start_date: string }): boolean {
  return rule.next_due === rule.start_date;
}

export function listDueOccurrences(
  schedule: RecurrenceSchedule,
  from: string,
  today: string,
  cap: number = MAX_CATCH_UP_OCCURRENCES,
): CatchUpResult {
  const occurrences: string[] = [];
  let cursor = from;
  let truncated = false;

  while (cursor <= today) {
    if (schedule.end_date && cursor > schedule.end_date) break;
    if (occurrences.length >= cap) {
      truncated = true;
      break;
    }
    occurrences.push(cursor);
    cursor = advanceOccurrence(schedule, cursor);
  }

  return { occurrences, nextDue: cursor, truncated };
}
