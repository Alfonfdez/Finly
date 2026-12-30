import { useState, useEffect, useCallback } from 'react';
import { useNavigation } from '@react-navigation/native';
import { useApp } from '../context/AppContext';
import { usePhotos } from './usePhotos';
import { useDeferredRefresh } from './useDeferredRefresh';
import { useRecurringDraft } from './useRecurringDraft';
import { useRecurringEditScope } from './useRecurringEditScope';
import { useTransactionFields } from './useTransactionFields';
import { useTransactionFormDirty } from './useTransactionFormDirty';
import { useTransactionFormSubmit } from './useTransactionFormSubmit';
import {
  type TransactionType,
  type RecurrenceFrequency,
  type TransactionDraft,
  type RecurrenceDraft,
  type RecurrenceScope,
} from '../constants/types';
import { lastDayAnchorUseful } from '../utils/recurrence';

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

  const {
    isDirty,
    canSubmit,
    ruleUnmaterialized,
    ruleStartMovedEarlier,
  } = useTransactionFormDirty({
    draft: {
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
    },
    initial: {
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
    },
    ruleMode,
    editing,
    repeatScope,
  });

  // The last-day checkbox is only offered on a month-end date (see spec 028 §4).
  // Clearing the flag when it is hidden keeps "checkbox visible" and "rule anchored
  // on the last day" in sync — otherwise changing the start to an ordinary day would
  // silently keep anchoring the rule on that month's end.
  useEffect(() => {
    if (repeatLastDay && !lastDayAnchorUseful(repeatFrequency, day)) {
      setRepeatLastDay(false);
    }
  }, [repeatFrequency, day, repeatLastDay, setRepeatLastDay]);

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

  const { submitting, handleSubmit } = useTransactionFormSubmit({
    canSubmit,
    categoryId,
    numericAmount,
    accountId,
    type,
    day,
    comment,
    photos,
    selectedTags,
    buildRecurrence,
    ruleMode,
    onSubmit,
    onSubmitRule,
    onBeforeSubmitRule,
    finalizePhotos,
    deferredRefresh,
    navigation,
    errorTitle,
    errorMessage,
  });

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
