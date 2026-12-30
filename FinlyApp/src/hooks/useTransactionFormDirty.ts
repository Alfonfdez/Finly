import { useMemo } from 'react';
import {
  RECURRENCE_SCOPES,
  type RecurrenceFrequency,
  type RecurrenceScope,
  type RecurringNameError,
  type TransactionType,
} from '../constants/types';
import { buildTransactionBaseline, isRuleDraftChanged, isTransactionDraftDirty } from '../utils/transactionFormDirty';
import { isRuleUnmaterialized } from '../utils/recurrence';
import { toDateOnly } from '../utils/dateMath';

export interface TransactionFormDirtyDraft {
  type: TransactionType;
  numericAmount: number | null;
  accountId: number | undefined;
  categoryId: number | null;
  day: Date;
  comment: string;
  selectedTags: number[];
  photos: string[];
  repeatName: string;
  repeatFrequency: RecurrenceFrequency;
  repeatInterval: number;
  repeatEnd: Date | null;
  repeatLastDay: boolean;
  repeatNameError: RecurringNameError | null;
  repeatMinDate: Date;
}

export interface TransactionFormDirtyInitial {
  initialType: TransactionType;
  initialAmount?: string;
  initialAccountId: number | undefined;
  initialCategoryId: number | null;
  initialDay: Date;
  initialComment: string;
  initialTagIds?: number[];
  initialPhotos: string[];
  initialRuleNextDue?: string | null;
  initialRuleOccurrenceDates?: string[];
  initialRepeatName?: string;
  initialRepeatFrequency?: RecurrenceFrequency;
  initialRepeatInterval?: number;
  initialRepeatEnd?: Date | null;
  initialRepeatLastDay?: boolean;
}

export interface UseTransactionFormDirtyOptions {
  draft: TransactionFormDirtyDraft;
  initial: TransactionFormDirtyInitial;
  ruleMode?: boolean;
  editing?: boolean;
  repeatScope?: RecurrenceScope;
}

/**
 * Derived dirty, submit-eligibility and rule-state values for the transaction
 * form. Pure derivation over the current draft and the values it opened with.
 */
export function useTransactionFormDirty({
  draft,
  initial,
  ruleMode = false,
  editing = false,
  repeatScope,
}: UseTransactionFormDirtyOptions) {
  const {
    type,
    numericAmount,
    accountId,
    categoryId,
    day,
    comment,
    selectedTags,
    photos,
    repeatName,
    repeatFrequency,
    repeatInterval,
    repeatEnd,
    repeatLastDay,
    repeatNameError,
    repeatMinDate,
  } = draft;
  const {
    initialType,
    initialAmount,
    initialAccountId,
    initialCategoryId,
    initialDay,
    initialComment,
    initialTagIds,
    initialPhotos,
    initialRuleNextDue,
    initialRuleOccurrenceDates,
    initialRepeatName,
    initialRepeatFrequency,
    initialRepeatInterval,
    initialRepeatEnd,
    initialRepeatLastDay,
  } = initial;

  // What the draft is measured against: the row as stored right now. Building it from the
  // initial values (instead of freezing it at mount) means an external rewrite — e.g. a
  // "Future + past" rule edit touching this row — re-baselines the comparison, so the
  // draft is compared with what is actually stored and picking the stored value back
  // leaves nothing to save.
  const baseline = useMemo(() => buildTransactionBaseline({
    type: initialType,
    initialAmount,
    accountId: initialAccountId,
    categoryId: initialCategoryId,
    initialDay,
    initialComment,
    initialTagIds,
    initialPhotos,
  }), [
    initialType, initialAmount, initialAccountId, initialCategoryId, initialDay,
    initialComment, initialTagIds, initialPhotos,
  ]);

  /** Whether the transaction fields differ from what is stored (see `baseline`). */
  const transactionDirty = useMemo(() => isTransactionDraftDirty({
    type,
    numericAmount,
    accountId,
    categoryId,
    day,
    comment,
    selectedTags,
    photos,
  }, baseline), [type, numericAmount, accountId, categoryId, day, comment, selectedTags, photos, baseline]);

  /** Rule mode only: whether the recurring draft differs from the loaded rule. */
  const ruleDraftChanged = useMemo(() => isRuleDraftChanged({
    repeatName,
    repeatFrequency,
    repeatInterval,
    repeatEnd,
    repeatLastDay,
  }, {
    ruleMode,
    initialRepeatName,
    initialRepeatFrequency,
    initialRepeatInterval,
    initialRepeatEnd,
    initialRepeatLastDay,
    initialDay,
  }), [
    ruleMode, repeatName, initialRepeatName, repeatFrequency, initialRepeatFrequency,
    repeatInterval, initialRepeatInterval, repeatEnd, initialRepeatEnd,
    repeatLastDay, initialRepeatLastDay, initialDay,
  ]);

  /** Whether the draft differs from what is stored (see `baseline`). */
  const isDirty = transactionDirty || ruleDraftChanged;

  const canSubmit = useMemo(() => {
    if (categoryId === null) return false;
    if (numericAmount === null || numericAmount <= 0) return false;
    if (day === null) return false;
    if (accountId === undefined) return false;
    if (ruleMode && repeatNameError) return false;
    if (ruleMode && repeatEnd && repeatEnd < repeatMinDate) return false;
    // On an edit screen Save only applies a real change — and picking the original
    // value back counts as "no change". Switching the rule edit scope away from the
    // default is itself a change (it back-fills/handles the past).
    const scopeChanged = ruleMode && repeatScope !== undefined && repeatScope !== RECURRENCE_SCOPES.future;
    if (editing && !isDirty && !scopeChanged) return false;
    return true;
  }, [
    categoryId, numericAmount, day, accountId, ruleMode, repeatNameError, repeatEnd, repeatMinDate,
    editing, isDirty, repeatScope,
  ]);

  // A rule whose cursor still equals its start and that has never generated a
  // transaction is "fresh": editing the start date re-anchors it from the new start
  // instead of keeping the stale (future) cursor.
  const hasGeneratedOccurrences = (initialRuleOccurrenceDates?.length ?? 0) > 0;
  const ruleUnmaterialized =
    initialRuleNextDue != null &&
    !hasGeneratedOccurrences &&
    isRuleUnmaterialized({ next_due: initialRuleNextDue, start_date: toDateOnly(initialDay) });
  // Editing a rule that already generated transactions with an earlier start does
  // not recreate the past occurrences (the cursor floor keeps them skipped).
  const ruleStartMovedEarlier = initialRuleNextDue != null && !ruleUnmaterialized && toDateOnly(day) < toDateOnly(initialDay);

  return {
    transactionDirty,
    ruleDraftChanged,
    isDirty,
    canSubmit,
    ruleUnmaterialized,
    ruleStartMovedEarlier,
  };
}
