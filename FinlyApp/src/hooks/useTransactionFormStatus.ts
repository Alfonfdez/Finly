import { useMemo } from 'react';
import { t } from '../i18n';
import {
  type RecurrenceFrequency,
  type RecurrenceScope,
  type RecurringNameError,
  RECURRENCE_SCOPES,
} from '../constants/types';
import type { Config } from '../database/types';
import { MAX_CATCH_UP_OCCURRENCES, buildRecurrenceSchedule } from '../utils/recurrence';
import { recurrencePreview } from '../utils/recurrenceEdit';
import { toDateOnly, todayDateOnly } from '../utils/dateMath';
import { formFieldVisibility, FORM_MODES, type FormMode } from '../utils/formFieldVisibility';
import { getTransactionFormHintText } from '../utils/formHints';

export interface TransactionFormStatusInitial {
  ruleMode?: boolean;
  transactionId?: number;
  initialDay: Date;
  initialRuleNextDue?: string | null;
  initialRuleActive?: boolean;
  initialRepeatFrequency?: RecurrenceFrequency;
  initialRepeatInterval?: number;
  initialRepeatEnd?: Date | null;
  initialRepeatLastDay?: boolean;
  repeatScope?: RecurrenceScope;
  initialRuleSkippedFrom?: string | null;
  initialRuleOccurrenceDates?: string[];
}

export interface TransactionFormStatusDraft {
  day: Date;
  repeatFrequency: RecurrenceFrequency;
  repeatInterval: number;
  repeatEnd: Date | null;
  repeatLastDay: boolean;
  ruleUnmaterialized: boolean;
  canSubmit: boolean;
  submitting: boolean;
  categoryId: number | null;
  numericAmount: number | null;
  accountId: number | undefined;
  repeatNameError: RecurringNameError | null;
  repeatMinDate: Date;
}

export interface UseTransactionFormStatusProps {
  config: Config;
  initial: TransactionFormStatusInitial;
  draft: TransactionFormStatusDraft;
}

/** Derived validation, hint and visibility state for the transaction form. */
export function useTransactionFormStatus({
  config,
  initial,
  draft,
}: UseTransactionFormStatusProps) {
  const {
    ruleMode,
    transactionId,
    initialDay,
    initialRuleNextDue,
    initialRuleActive,
    initialRepeatFrequency,
    initialRepeatInterval,
    initialRepeatEnd,
    initialRepeatLastDay,
    repeatScope,
    initialRuleSkippedFrom,
    initialRuleOccurrenceDates,
  } = initial;
  const {
    day,
    repeatFrequency,
    repeatInterval,
    repeatEnd,
    repeatLastDay,
    ruleUnmaterialized,
    canSubmit,
    submitting,
    categoryId,
    numericAmount,
    accountId,
    repeatNameError,
    repeatMinDate,
  } = draft;
  const labels = t();

  // Which optional sections to show depends on the screen: Add vs Modify
  // transaction, New vs Edit recurring rule (see `formFieldVisibility`).
  const mode: FormMode = ruleMode
    ? (initialRuleNextDue != null ? FORM_MODES.editRule : FORM_MODES.createRule)
    : (transactionId !== undefined ? FORM_MODES.modify : FORM_MODES.add);
  const fieldVisibility = useMemo(() => formFieldVisibility(config, mode), [config, mode]);

  // The rule's schedule before the edit, so the Summary can tell that today's
  // occurrence already exists (avoid re-counting it on a "Future only" save).
  const previousSchedule = useMemo(() => {
    if (initialRuleNextDue == null || initialRepeatFrequency == null) return null;
    return buildRecurrenceSchedule(
      initialDay,
      initialRepeatFrequency,
      initialRepeatInterval ?? 1,
      initialRepeatEnd ? toDateOnly(initialRepeatEnd) : null,
      initialRepeatLastDay ?? false,
    );
  }, [
    initialDay,
    initialRepeatFrequency,
    initialRepeatInterval,
    initialRepeatEnd,
    initialRepeatLastDay,
    initialRuleNextDue,
  ]);

  // Mirrors the service guard: a rule whose due backlog cannot finish in one run is
  // refused, so the form blocks Save and explains it in the bottom hint.
  const tooManyOccurrences = useMemo(() => {
    if (!ruleMode || initialRuleActive === false) return false;
    const schedule = buildRecurrenceSchedule(
      day,
      repeatFrequency,
      repeatInterval,
      repeatEnd ? toDateOnly(repeatEnd) : null,
      repeatLastDay,
    );
    const today = todayDateOnly();
    if (initialRuleNextDue == null) {
      return recurrencePreview(schedule, { today }).truncated;
    }
    return recurrencePreview(schedule, {
      today,
      cursor: ruleUnmaterialized ? schedule.start_date : initialRuleNextDue,
      scope: repeatScope ?? RECURRENCE_SCOPES.future,
      skippedFrom: initialRuleSkippedFrom ?? null,
      previousSchedule,
      existingOccurrences: new Set(initialRuleOccurrenceDates ?? []),
    }).truncated;
  }, [
    ruleMode,
    initialRuleActive,
    initialRuleNextDue,
    initialRuleSkippedFrom,
    initialRuleOccurrenceDates,
    repeatScope,
    day,
    repeatFrequency,
    repeatInterval,
    repeatEnd,
    repeatLastDay,
    previousSchedule,
    ruleUnmaterialized,
  ]);

  const saveDisabled = !canSubmit || submitting || tooManyOccurrences;

  // The recurring end date must be on/after the first occurrence (which shifts when skipping the first one).
  const repeatEndConflict = !!ruleMode && !!repeatEnd && repeatEnd < repeatMinDate;

  // Every condition that still blocks the save, as a red checklist above the button.
  const hintText = getTransactionFormHintText(
    {
      categoryId, numericAmount, accountId, repeatEndConflict, ruleMode, repeatNameError,
      repeatTooMany: tooManyOccurrences,
    },
    {
      category: labels.add_hint_category,
      amount: labels.add_hint_amount,
      account: labels.add_hint_account,
      repeatEnd: labels.add_hint_repeat_end,
      repeatName: labels.recurring_hint_name,
      repeatNameTaken: labels.recurring_hint_name_taken,
      // The advice adapts to the draft: "add an end date" only makes sense when none is set.
      repeatTooMany: repeatEnd
        ? labels.recurring_too_many_occurrences_end(MAX_CATCH_UP_OCCURRENCES)
        : labels.recurring_too_many_occurrences(MAX_CATCH_UP_OCCURRENCES),
    },
  );

  return {
    fieldVisibility,
    previousSchedule,
    tooManyOccurrences,
    saveDisabled,
    hintText,
  };
}
