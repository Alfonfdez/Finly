import { type RecurrenceFrequency, type TransactionType } from '../constants/types';
import { areIdListsEqual } from './arrays';
import { parseAmountValue } from './amountInput';
import { toDateOnly } from './dateMath';
import { lastDayAnchorUseful } from './recurrence';

export interface TransactionBaselineInput {
  type: TransactionType;
  initialAmount?: string;
  accountId: number | undefined;
  categoryId: number | null;
  initialDay: Date;
  initialComment: string;
  initialTagIds?: number[];
  initialPhotos: string[];
}

export interface TransactionBaseline {
  type: TransactionType;
  amount: number | null;
  accountId: number | undefined;
  categoryId: number | null;
  day: string;
  comment: string | null;
  tagIds: number[];
  photos: string[];
}

export interface TransactionDraftSnapshot {
  type: TransactionType;
  numericAmount: number | null;
  accountId: number | undefined;
  categoryId: number | null;
  day: Date;
  comment: string;
  selectedTags: number[];
  photos: string[];
}

/** Normalize the values a transaction form opened with so edits can be compared to them. */
export function buildTransactionBaseline(input: TransactionBaselineInput): TransactionBaseline {
  return {
    type: input.type,
    amount: input.initialAmount !== undefined ? parseAmountValue(input.initialAmount) : null,
    accountId: input.accountId,
    categoryId: input.categoryId,
    day: toDateOnly(input.initialDay),
    comment: input.initialComment.trim() || null,
    tagIds: input.initialTagIds ?? [],
    photos: input.initialPhotos,
  };
}

/** Whether the transaction fields differ from the stored baseline. */
export function isTransactionDraftDirty(snapshot: TransactionDraftSnapshot, baseline: TransactionBaseline): boolean {
  return (
    snapshot.type !== baseline.type ||
    snapshot.numericAmount !== baseline.amount ||
    snapshot.accountId !== baseline.accountId ||
    snapshot.categoryId !== baseline.categoryId ||
    toDateOnly(snapshot.day) !== baseline.day ||
    (snapshot.comment.trim() || null) !== baseline.comment ||
    !areIdListsEqual(snapshot.selectedTags, baseline.tagIds) ||
    snapshot.photos.length !== baseline.photos.length ||
    snapshot.photos.some((photo, index) => photo !== baseline.photos[index])
  );
}

export interface RuleDraftInitial {
  ruleMode: boolean;
  initialRepeatName?: string;
  initialRepeatFrequency?: RecurrenceFrequency;
  initialRepeatInterval?: number;
  initialRepeatEnd?: Date | null;
  initialRepeatLastDay?: boolean;
  initialDay: Date;
}

export interface RuleDraftSnapshot {
  repeatName: string;
  repeatFrequency: RecurrenceFrequency;
  repeatInterval: number;
  repeatEnd: Date | null;
  repeatLastDay: boolean;
}

/**
 * Rule mode only: whether the recurring draft differs from the loaded rule — the
 * name (trimmed, as it is stored), frequency, interval, end date and the last-day
 * anchor. The flag is cleared when the start date makes the control hidden, so
 * compare against the effective initial intent: a 31-based last-day rule reads as
 * "not last day" on load and must not look changed.
 */
export function isRuleDraftChanged(snapshot: RuleDraftSnapshot, initial: RuleDraftInitial): boolean {
  if (!initial.ruleMode) return false;
  const initialEnd = initial.initialRepeatEnd ? toDateOnly(initial.initialRepeatEnd) : null;
  const currentEnd = snapshot.repeatEnd ? toDateOnly(snapshot.repeatEnd) : null;
  const initialLastDay = (initial.initialRepeatLastDay ?? false)
    && lastDayAnchorUseful(initial.initialRepeatFrequency ?? snapshot.repeatFrequency, initial.initialDay);
  return (
    snapshot.repeatName.trim() !== (initial.initialRepeatName ?? '').trim() ||
    snapshot.repeatFrequency !== (initial.initialRepeatFrequency ?? snapshot.repeatFrequency) ||
    snapshot.repeatInterval !== (initial.initialRepeatInterval ?? snapshot.repeatInterval) ||
    currentEnd !== initialEnd ||
    snapshot.repeatLastDay !== initialLastDay
  );
}
