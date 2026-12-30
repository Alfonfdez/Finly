import { describe, it, expect } from 'vitest';
import {
  buildTransactionBaseline,
  isRuleDraftChanged,
  isTransactionDraftDirty,
  type RuleDraftSnapshot,
  type TransactionBaselineInput,
  type TransactionDraftSnapshot,
} from '../../src/utils/transactionFormDirty';

const initial: TransactionBaselineInput = {
  type: 'expense',
  initialAmount: '1234.50',
  accountId: 2,
  categoryId: 3,
  initialDay: new Date(2026, 9, 6, 15, 30),
  initialComment: '  Lunch  ',
  initialTagIds: [4, 5],
  initialPhotos: ['data:image/jpeg;base64,abc'],
};

const baseline = buildTransactionBaseline(initial);

const snapshot: TransactionDraftSnapshot = {
  type: 'expense',
  numericAmount: 1234.5,
  accountId: 2,
  categoryId: 3,
  day: new Date(2026, 9, 6, 9, 0),
  comment: 'Lunch',
  selectedTags: [5, 4],
  photos: ['data:image/jpeg;base64,abc'],
};

describe('buildTransactionBaseline', () => {
  it('normalizes amount, date, comment, tags and photos', () => {
    expect(baseline).toEqual({
      type: 'expense',
      amount: 1234.5,
      accountId: 2,
      categoryId: 3,
      day: '2026-10-06',
      comment: 'Lunch',
      tagIds: [4, 5],
      photos: ['data:image/jpeg;base64,abc'],
    });
  });

  it('uses null amount and comment, and empty tags when omitted', () => {
    const empty = buildTransactionBaseline({
      type: 'income',
      accountId: undefined,
      categoryId: null,
      initialDay: new Date(2026, 0, 1),
      initialComment: '   ',
      initialPhotos: [],
    });
    expect(empty.amount).toBeNull();
    expect(empty.comment).toBeNull();
    expect(empty.tagIds).toEqual([]);
  });
});

describe('isTransactionDraftDirty', () => {
  it('is false when only time of day and tag order differ', () => {
    expect(isTransactionDraftDirty(snapshot, baseline)).toBe(false);
  });

  it('detects changed transaction fields', () => {
    expect(isTransactionDraftDirty({ ...snapshot, type: 'income' }, baseline)).toBe(true);
    expect(isTransactionDraftDirty({ ...snapshot, numericAmount: 1234.51 }, baseline)).toBe(true);
    expect(isTransactionDraftDirty({ ...snapshot, accountId: 4 }, baseline)).toBe(true);
    expect(isTransactionDraftDirty({ ...snapshot, categoryId: null }, baseline)).toBe(true);
    expect(isTransactionDraftDirty({ ...snapshot, day: new Date(2026, 9, 7) }, baseline)).toBe(true);
    expect(isTransactionDraftDirty({ ...snapshot, comment: 'Dinner' }, baseline)).toBe(true);
    expect(isTransactionDraftDirty({ ...snapshot, selectedTags: [4] }, baseline)).toBe(true);
    expect(isTransactionDraftDirty({ ...snapshot, photos: [] }, baseline)).toBe(true);
    expect(isTransactionDraftDirty({ ...snapshot, photos: ['data:image/jpeg;base64,xyz'] }, baseline)).toBe(true);
  });
});

describe('isRuleDraftChanged', () => {
  const ruleInitial = {
    ruleMode: true,
    initialRepeatName: 'Rent',
    initialRepeatFrequency: 'monthly' as const,
    initialRepeatInterval: 1,
    initialRepeatEnd: new Date(2026, 11, 31),
    initialRepeatLastDay: false,
    initialDay: new Date(2026, 0, 2),
  };
  const ruleSnapshot: RuleDraftSnapshot = {
    repeatName: ' Rent ',
    repeatFrequency: 'monthly',
    repeatInterval: 1,
    repeatEnd: new Date(2026, 11, 31, 12, 0),
    repeatLastDay: false,
  };

  it('is false in transaction mode', () => {
    expect(isRuleDraftChanged(ruleSnapshot, { ...ruleInitial, ruleMode: false })).toBe(false);
  });

  it('is false when only name whitespace or end-date time differs', () => {
    expect(isRuleDraftChanged(ruleSnapshot, ruleInitial)).toBe(false);
  });

  it('detects rule draft changes', () => {
    expect(isRuleDraftChanged({ ...ruleSnapshot, repeatName: 'Rent v2' }, ruleInitial)).toBe(true);
    expect(isRuleDraftChanged({ ...ruleSnapshot, repeatFrequency: 'weekly' }, ruleInitial)).toBe(true);
    expect(isRuleDraftChanged({ ...ruleSnapshot, repeatInterval: 2 }, ruleInitial)).toBe(true);
    expect(isRuleDraftChanged({ ...ruleSnapshot, repeatEnd: null }, ruleInitial)).toBe(true);
    expect(isRuleDraftChanged({ ...ruleSnapshot, repeatEnd: new Date(2027, 0, 1) }, ruleInitial)).toBe(true);
  });

  it('treats an effective last-day flag on a 31 anchor as unchanged', () => {
    const lastDayInitial = { ...ruleInitial, initialRepeatLastDay: true, initialDay: new Date(2026, 0, 31) };
    expect(isRuleDraftChanged({ ...ruleSnapshot, repeatLastDay: false }, lastDayInitial)).toBe(false);
    expect(isRuleDraftChanged({ ...ruleSnapshot, repeatLastDay: true }, { ...ruleInitial, initialRepeatLastDay: false })).toBe(true);
  });
});
