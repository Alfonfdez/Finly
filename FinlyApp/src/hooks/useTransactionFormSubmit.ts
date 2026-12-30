import { useCallback, useRef, useState } from 'react';
import type { RecurrenceDraft, TransactionDraft, TransactionType } from '../constants/types';
import { formatDateForDB } from '../utils/dbDates';
import { ERROR_PREFIXES, alertError, describeError, logError } from '../utils/errors';

export interface UseTransactionFormSubmitOptions {
  canSubmit: boolean;
  categoryId: number | null;
  numericAmount: number | null;
  accountId: number | undefined;
  type: TransactionType;
  day: Date;
  comment: string;
  photos: string[];
  selectedTags: number[];
  buildRecurrence: () => RecurrenceDraft;
  ruleMode?: boolean;
  onSubmit?: (data: TransactionDraft, tagIds: number[]) => Promise<void>;
  onSubmitRule?: (data: TransactionDraft, tagIds: number[], recurrence: RecurrenceDraft) => Promise<void>;
  onBeforeSubmitRule?: (data: TransactionDraft, recurrence: RecurrenceDraft) => Promise<boolean>;
  finalizePhotos: () => Promise<void>;
  deferredRefresh: () => void;
  navigation: { goBack: () => void };
  errorTitle: string;
  errorMessage: string;
}

/** Submission state and save/navigation flow for the transaction form. */
export function useTransactionFormSubmit({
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
  ruleMode = false,
  onSubmit,
  onSubmitRule,
  onBeforeSubmitRule,
  finalizePhotos,
  deferredRefresh,
  navigation,
  errorTitle,
  errorMessage,
}: UseTransactionFormSubmitOptions) {
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);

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

  return { submitting, handleSubmit };
}
