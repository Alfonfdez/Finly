import { RECURRENCE_SCOPES, type RecurrenceScope } from '../constants/types';
import {
  advanceOccurrence,
  isRuleUnmaterialized,
  isSkippedWindowRecoverable,
  listDueOccurrences,
  nextDueOnOrAfter,
  nextEffectiveOccurrence,
  recurrenceSkipWindow,
  type RecurrenceSchedule,
  type SkipWindow,
} from './recurrence';

/**
 * Whether `date` is an actual occurrence of `schedule`. An ended schedule's
 * `nextDueOnOrAfter` returns the first slot after the end date, which is a probe
 * cursor, not a generated occurrence.
 */
function hasOccurrenceOn(schedule: RecurrenceSchedule, date: string): boolean {
  if (date < schedule.start_date) return false;
  if (schedule.end_date != null && date > schedule.end_date) return false;
  return nextDueOnOrAfter(schedule, date) === date;
}

/**
 * The cursor an edit anchors from: a not-yet-started rule ("fresh") uses the NEW
 * schedule's start so moving the start re-anchors it; otherwise keep the rule's own
 * cursor (it may encode a deliberate skip from a pause/resume or a previous edit).
 */
export function ruleEditCursor(
  rule: { next_due: string; start_date: string },
  schedule: RecurrenceSchedule,
): string {
  return isRuleUnmaterialized(rule) ? schedule.start_date : rule.next_due;
}

/**
 * Edit cursor that also accounts for the rule's generated history. A rule whose
 * cursor happens to equal its start is only fresh when it never generated anything;
 * a started rule moved to a future start must keep its future cursor.
 */
export function ruleEditCursorForEdit(
  rule: { next_due: string; start_date: string },
  schedule: RecurrenceSchedule,
  hasGeneratedOccurrences: boolean,
): string {
  return hasGeneratedOccurrences ? rule.next_due : ruleEditCursor(rule, schedule);
}

/**
 * The same cursor rule when the caller already knows whether the rule is
 * unmaterialized (the form holds the flag, not the rule row). `nextDue` stays
 * `null` in create mode so the summary keeps reading the schedule.
 */
export function ruleEditCursorFrom(
  unmaterialized: boolean,
  nextDue: string | null,
  schedule: RecurrenceSchedule,
): string | null {
  return unmaterialized ? schedule.start_date : nextDue;
}

export interface EditAnchorOptions {
  cursor: string;
  scope: RecurrenceScope;
  today: string;
  /** Earliest skipped occurrence to recover with "Future + past". */
  skippedFrom?: string | null;
  /**
   * The rule's schedule BEFORE the edit. The app has generated every occurrence of
   * it up to today, so it tells whether today's occurrence already exists — a
   * "Future only" edit then starts at the next occurrence instead of re-counting it.
   */
  previousSchedule?: RecurrenceSchedule | null;
  /**
   * Dates that already have a generated transaction. They are the authoritative
   * source for "today already generated" when the rule's schedule was edited
   * (e.g. its end date was shortened and later extended).
   */
  existingOccurrences?: ReadonlySet<string>;
}

/**
 * First occurrence a save will generate (the cursor anchor).
 * - "Future only": the new schedule's first occurrence on/after today (occurrences
 *   before today are skipped). Today's occurrence is also skipped when it already
 *   exists (it was generated under the previous schedule); but a schedule change that
 *   introduces today/future occurrences takes effect from **today**, never from the
 *   rule's stale cursor.
 * - "Future + past": back-fills from the rule's cursor — or the earliest recorded
 *   skipped occurrence.
 */
export function resolveEditAnchor(
  schedule: RecurrenceSchedule,
  { cursor, scope, today, skippedFrom = null, previousSchedule = null, existingOccurrences }: EditAnchorOptions,
): string {
  if (scope === RECURRENCE_SCOPES.futureAndPast) {
    const base = skippedFrom != null && skippedFrom < cursor ? skippedFrom : cursor;
    const anchor = nextDueOnOrAfter(schedule, base);
    // Shortening the end date can move the probe to end+1, which may be before the
    // rule's current cursor. Never move an ended rule's cursor backwards.
    return schedule.end_date != null && anchor > schedule.end_date && cursor > anchor ? cursor : anchor;
  }
  const anchor = nextDueOnOrAfter(schedule, today);
  // Shortening the end date can move the probe to end+1, which may be before the
  // rule's current cursor. Never move an ended rule's cursor backwards.
  if (schedule.end_date != null && anchor > schedule.end_date) {
    return cursor > anchor ? cursor : anchor;
  }
  const todayAlreadyGenerated =
    anchor === today &&
    (existingOccurrences?.has(today) ||
      (previousSchedule != null && hasOccurrenceOn(previousSchedule, today)));
  return todayAlreadyGenerated ? advanceOccurrence(schedule, today) : anchor;
}

export interface RecurrencePreviewOptions {
  today: string;
  /** Edit mode: the rule's cursor (omit/null for create). */
  cursor?: string | null;
  scope?: RecurrenceScope;
  skippedFrom?: string | null;
  /** The rule's schedule before the edit (see {@link resolveEditAnchor}). */
  previousSchedule?: RecurrenceSchedule | null;
  /**
   * Scheduled dates that already have a generated transaction. Excluded from `count`,
   * so a back-fill summary reports only the occurrences the save will actually create.
   */
  existingOccurrences?: ReadonlySet<string>;
}

export interface RecurrencePreview {
  /** First (create) or next (edit) occurrence the save will generate. */
  firstDate: string;
  /** Number of transactions the save creates now (up to `today`, bounded). */
  count: number;
  /** The due backlog exceeds the run cap: the save must be refused. */
  truncated: boolean;
}

/**
 * What a recurring-form save will generate: the first/next occurrence date and
 * how many transactions it creates immediately (up to `today`, respecting the end
 * date). Mirrors the service's materialization.
 */
export function recurrencePreview(
  schedule: RecurrenceSchedule,
  { today, cursor = null, scope = RECURRENCE_SCOPES.future, skippedFrom = null, previousSchedule = null, existingOccurrences }: RecurrencePreviewOptions,
): RecurrencePreview {
  const firstDate =
    cursor == null
      ? schedule.start_date
      : resolveEditAnchor(schedule, { cursor, scope, today, skippedFrom, previousSchedule, existingOccurrences });
  const { occurrences, truncated } = listDueOccurrences(schedule, firstDate, today);
  const missing = existingOccurrences
    ? occurrences.filter(occurrence => !existingOccurrences.has(occurrence))
    : occurrences;
  return { firstDate, count: missing.length, truncated };
}

export interface RecurrenceEditPlanOptions {
  /** The schedule AFTER the edit. */
  schedule: RecurrenceSchedule;
  /** The rule's schedule BEFORE the edit (used to skip an already-generated today). */
  previousSchedule?: RecurrenceSchedule | null;
  /** The rule's cursor before the edit (see {@link ruleEditCursor}). */
  cursor: string;
  scope: RecurrenceScope;
  today: string;
  /** Earliest occurrence a previous "Future only" edit skipped. */
  skippedFrom?: string | null;
  /** Scheduled dates that already have a generated transaction (see {@link RecurrencePreviewOptions}). */
  existingOccurrences?: ReadonlySet<string>;
  /**
   * The rule is paused: reconciliation skips it, so a save can never create an
   * occurrence. The cursor and the skipped window are then left untouched (resuming
   * re-anchors the cursor anyway) and the preview reports 0 created.
   */
  ruleActive?: boolean;
}

export interface RecurrenceEditPlan {
  /** New cursor (`next_due`) to persist. */
  nextDue: string;
  /** `skipped_from` to persist (null when nothing is recoverable). */
  skippedFrom: string | null;
  /** Occurrences a "Future only" save would skip. */
  skipWindow: SkipWindow | null;
  /** What the form's Summary block shows. */
  preview: RecurrencePreview;
}

/**
 * The single source of truth for a recurring-rule edit: the new cursor, the skipped
 * window, the recoverable-skip record and the Summary preview. Used by both the write
 * (`saveRecurringRuleEdit`) and the form, so the UI and the persisted result can't drift.
 */
export function planEdit({
  schedule,
  previousSchedule = null,
  cursor,
  scope,
  today,
  skippedFrom = null,
  existingOccurrences,
  ruleActive = true,
}: RecurrenceEditPlanOptions): RecurrenceEditPlan {
  // A paused rule is skipped by reconciliation: the save can only rewrite the
  // transactions it already generated. Keep the cursor/window (the resume
  // re-anchors the cursor anyway) and report that nothing will be created.
  if (!ruleActive) {
    return {
      nextDue: cursor,
      skippedFrom: skippedFrom ?? null,
      skipWindow: null,
      preview: { firstDate: nextEffectiveOccurrence(schedule, cursor, today), count: 0, truncated: false },
    };
  }

  const skipWindow = scope === RECURRENCE_SCOPES.future
    ? recurrenceSkipWindow(schedule, cursor, today, existingOccurrences)
    : null;
  const nextDue = resolveEditAnchor(schedule, { cursor, scope, today, skippedFrom, previousSchedule, existingOccurrences });
  let nextSkippedFrom = scope === RECURRENCE_SCOPES.futureAndPast ? null : skippedFrom ?? skipWindow?.from ?? null;
  if (!isSkippedWindowRecoverable(nextSkippedFrom, schedule.end_date, today)) {
    nextSkippedFrom = null;
  }
  const preview = recurrencePreview(schedule, { today, cursor, scope, skippedFrom, previousSchedule, existingOccurrences });
  return { nextDue, skippedFrom: nextSkippedFrom, skipWindow, preview };
}
