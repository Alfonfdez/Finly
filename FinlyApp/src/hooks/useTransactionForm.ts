import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { useNavigation } from '@react-navigation/native';
import { useApp } from '../context/AppContext';
import { usePhotos } from './usePhotos';
import { useDeferredRefresh } from './useDeferredRefresh';
import { useRecurringDraft } from './useRecurringDraft';
import { useRecurringEditScope } from './useRecurringEditScope';
import { useTransactionFields } from './useTransactionFields';
import {
  type TransactionType,
  type RecurrenceFrequency,
  type TransactionDraft,
  type RecurrenceDraft,
  type RecurrenceScope,
  RECURRENCE_SCOPES,
} from '../constants/types';
import { buildTransactionBaseline, isRuleDraftChanged, isTransactionDraftDirty } from '../utils/transactionFormDirty';
import { formatDateForDB } from '../utils/dbDates';
import { isRuleUnmaterialized, lastDayAnchorUseful } from '../utils/recurrence';
import { toDateOnly } from '../utils/dateMath';
import { ERROR_PREFIXES, alertError, describeError, logError } from '../utils/errors';

export type { TransactionDraft, RecurrenceDraft } from '../constants/types';

export interface UseTransactionFormProps {
  initialType: TransactionType;
  initialAccountId: number | undefined;
  initialCategoryId: number | null;
  initialReorderedCategory: number | null;
  initialDay: Date;
  transactionId?: number;
  initialComment: string;
  initialPhotos: string[];
  initialAmount?: string;
  errorTitle: string;
  errorMessage: string;
  onSubmit?: (data: TransactionDraft, tagIds: number[]) => Promise<void>;
  onSubmitRule?: (data: TransactionDraft, tagIds: number[], recurrence: RecurrenceDraft) => Promise<void>;
  /** Runs before `onSubmitRule`; returning false aborts the save (e.g. a confirmation dialog). */
  onBeforeSubmitRule?: (data: TransactionDraft, recurrence: RecurrenceDraft) => Promise<boolean>;
  resetTagsOnFirstFocus?: boolean;
  onError?: () => void;
  ruleMode?: boolean;
  initialRepeatFrequency?: RecurrenceFrequency;
  initialRepeatInterval?: number;
  initialRepeatEnd?: Date | null;
  initialTagIds?: number[];
  initialRuleNextDue?: string | null;
  initialRuleActive?: boolean;
  initialRuleSkippedFrom?: string | null;
  initialRuleOccurrenceDates?: string[];
  initialRepeatName?: string;
  initialRepeatLastDay?: boolean;
  existingRepeatNames?: string[];
  /** The form edits an existing transaction/rule: Save requires an actual change. */
  editing?: boolean;
  /** Recurring edit scope; outside the default (`future`) it counts as a change. */
  repeatScope?: RecurrenceScope;
}

export function useTransactionForm({
  initialType,
  initialAccountId,
  initialCategoryId,
  initialReorderedCategory,
  initialDay,
  transactionId,
  initialComment,
  initialPhotos,
  initialAmount,
  errorTitle,
  errorMessage,
  onSubmit,
  onSubmitRule,
  onBeforeSubmitRule,
  resetTagsOnFirstFocus = false,
  onError,
  ruleMode = false,
  initialRepeatFrequency,
  initialRepeatInterval,
  initialRepeatEnd,
  initialTagIds,
  initialRuleNextDue,
  initialRuleActive,
  initialRuleSkippedFrom,
  initialRuleOccurrenceDates,
  initialRepeatName,
  initialRepeatLastDay,
  existingRepeatNames,
  editing = false,
  repeatScope,
}: UseTransactionFormProps) {
  const {
    type, setType,
    amountRaw, setAmountRaw,
    accountId,
    categoryId, setCategoryId,
    day, setDay,
    selectedTags,
    comment, setComment,
    numericAmount,
    selectableAccounts,
    selectedAccount,
    visibleCategories,
    hasMore,
    handleToggleTag,
    handleCreateTag,
    selectAccount,
    selectDate,
    inputRef,
    scrollRef,
    config,
    tags,
  } = useTransactionFields({
    initialType,
    initialAccountId,
    initialCategoryId,
    initialReorderedCategory,
    initialDay,
    initialComment,
    initialAmount,
    initialTagIds,
    resetTagsOnFirstFocus,
    onError,
  });

  const { refresh: refreshAll } = useApp();
  const deferredRefresh = useDeferredRefresh(refreshAll);
  const navigation = useNavigation();
  const { photos, handleTakePhoto, handlePickFromGallery, handleRemovePhoto, finalizePhotos } = usePhotos(initialPhotos);

  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);

  const {
    repeatFrequency, setRepeatFrequency,
    repeatInterval, setRepeatInterval,
    repeatEnd, setRepeatEnd,
    repeatLastDay, setRepeatLastDay,
    repeatName, setRepeatName,
    repeatMinDate,
    repeatNameError,
    repeatNameErrorDisplay,
    markNameTouched,
    modalRepeatEndVisible, setModalRepeatEndVisible,
    buildRecurrence,
  } = useRecurringDraft({
    day,
    ruleMode,
    existingRepeatNames,
    initialRepeatFrequency,
    initialRepeatInterval,
    initialRepeatEnd,
    initialRepeatName,
    initialRepeatLastDay,
  });

  const [modalAccountVisible, setModalAccountVisible] = useState(false);
  const [modalCalendarVisible, setModalCalendarVisible] = useState(false);
  const [calculatorVisible, setCalculatorVisible] = useState(false);

  // What the draft is measured against: the row as stored right now. Building it from the
  // props (instead of freezing it at mount) means an external rewrite — e.g. a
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

  // The last-day checkbox is only offered on a month-end date (see spec 028 §4).
  // Clearing the flag when it is hidden keeps "checkbox visible" and "rule anchored
  // on the last day" in sync — otherwise changing the start to an ordinary day would
  // silently keep anchoring the rule on that month's end.
  useEffect(() => {
    if (repeatLastDay && !lastDayAnchorUseful(repeatFrequency, day)) {
      setRepeatLastDay(false);
    }
  }, [repeatFrequency, day, repeatLastDay, setRepeatLastDay]);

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

  const { recurringPastAffected, recurringDetailsChanged } = useRecurringEditScope({
    ruleMode,
    day,
    frequency: repeatFrequency,
    interval: repeatInterval,
    end: repeatEnd,
    lastDay: repeatLastDay,
    accountId,
    categoryId,
    amount: numericAmount,
    comment,
    type,
    tagIds: selectedTags,
    initialAccountId,
    initialCategoryId,
    initialAmount,
    initialComment,
    initialType,
    initialTagIds,
    initialRuleNextDue,
    ruleUnmaterialized,
    initialRuleActive,
    initialRuleSkippedFrom,
  });

  const handleSelectAccount = useCallback((id: number) => {
    selectAccount(id);
    setModalAccountVisible(false);
  }, [selectAccount]);

  const handleSelectDate = useCallback((date: Date) => {
    selectDate(date);
    setModalCalendarVisible(false);
  }, [selectDate]);

  const handleSubmit = useCallback(async () => {
    if (!canSubmit || submittingRef.current) return;
    if (categoryId === null || numericAmount === null || accountId === undefined) return;
    submittingRef.current = true;
    setSubmitting(true);

    try {
      const dateStr = formatDateForDB(day);
      const draft: TransactionDraft = {
        account_id: accountId,
        category_id: categoryId,
        type,
        amount: numericAmount,
        description: comment.trim() || null,
        photo: photos.length > 0 ? JSON.stringify(photos) : null,
        date: dateStr,
      };

      if (ruleMode && onSubmitRule) {
        const recurrence = buildRecurrence();
        if (onBeforeSubmitRule && !(await onBeforeSubmitRule(draft, recurrence))) return;
        await onSubmitRule(draft, selectedTags, recurrence);
      } else {
        await onSubmit?.(draft, selectedTags);
      }
      await finalizePhotos();

      navigation.goBack();
      deferredRefresh();
    } catch (err) {
      logError(ERROR_PREFIXES.transactionSubmit, describeError(err));
      alertError(errorTitle, errorMessage);
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }, [canSubmit, categoryId, numericAmount, accountId, type, day, comment, photos, selectedTags, buildRecurrence, ruleMode, onSubmit, onSubmitRule, onBeforeSubmitRule, finalizePhotos, deferredRefresh, navigation, errorTitle, errorMessage]);

  return {
    type, setType,
    amountRaw, setAmountRaw,
    accountId,
    categoryId, setCategoryId,
    day, setDay,
    selectedTags, comment, setComment,
    submitting,
    photos,
    repeatFrequency, setRepeatFrequency,
    repeatInterval, setRepeatInterval,
    repeatEnd, setRepeatEnd,
    repeatLastDay, setRepeatLastDay,
    repeatMinDate,
    recurringPastAffected,
    recurringDetailsChanged,
    ruleUnmaterialized,
    ruleStartMovedEarlier,
    repeatName, setRepeatName, repeatNameError,
    repeatNameErrorDisplay, markNameTouched,
    modalAccountVisible, setModalAccountVisible,
    modalCalendarVisible, setModalCalendarVisible,
    modalRepeatEndVisible, setModalRepeatEndVisible,
    calculatorVisible, setCalculatorVisible,
    handleToggleTag, handleCreateTag,
    handleSelectAccount, handleSelectDate,
    handleSubmit,
    handleTakePhoto, handlePickFromGallery, handleRemovePhoto,
    canSubmit, visibleCategories, hasMore, selectedAccount, selectableAccounts, numericAmount,
    isDirty,
    inputRef, scrollRef,
    config, tags,
  };
}
