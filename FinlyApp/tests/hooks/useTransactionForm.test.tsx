import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import type { ReactNode } from 'react';
import { renderHook, act } from '@testing-library/react-native';
import { useTransactionForm, type TransactionDraft, type RecurrenceDraft } from '../../src/hooks/useTransactionForm';
import { buildAppMock, getAppStub, setAppData, resetAppStub } from '../component/helpers/appStub';
import type { Account, Category, Tag } from '../../src/database/types';
import type { TransactionType, RecurrenceFrequency, RecurrenceScope } from '../../src/constants/types';
import { setConfig, resetStub } from '../component/helpers/configStub';
import { setLanguage } from '../../src/i18n';
import { setPendingCategory } from '../../src/utils/pendingCategory';

interface UseTransactionFormProps {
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
  onSubmit: (data: TransactionDraft, tagIds: number[]) => Promise<void>;
  onSubmitRule?: (data: TransactionDraft, tagIds: number[], recurrence: RecurrenceDraft) => Promise<void>;
  resetTagsOnFirstFocus?: boolean;
  onError?: () => void;
  ruleMode?: boolean;
  initialTagIds?: number[];
  initialRuleNextDue?: string | null;
  initialRuleOccurrenceDates?: string[];
  initialRepeatFrequency?: RecurrenceFrequency;
  initialRepeatInterval?: number;
  initialRepeatEnd?: Date | null;
  initialRepeatName?: string;
  initialRepeatLastDay?: boolean;
  existingRepeatNames?: string[];
  editing?: boolean;
  repeatScope?: RecurrenceScope;
}

const mockGetCategoryUsageCounts = vi.fn(
  async (_userId: number, _type: TransactionType, _start: string, _accountId: number) =>
    [] as { id: number; name: string; icon: string; color: string; count: number }[],
);
const mockTagCreate = vi.fn(async (_data: unknown) => ({
  id: 900,
  user_id: 1,
  name: 'NewTag',
  created_at: '2026-01-01 00:00:00',
}) as Tag);

vi.mock('../../src/database', () => ({
  transactionRepository: {
    getCategoryUsageCounts: (userId: number, type: TransactionType, start: string, accountId: number) =>
      mockGetCategoryUsageCounts(userId, type, start, accountId),
  },
  tagRepository: {
    create: (data: unknown) => mockTagCreate(data),
  },
}));

const nav = { goBack: vi.fn(), navigate: vi.fn() };

vi.mock('@react-navigation/native', async () => {
  const React = await import('react');
  return {
    useNavigation: () => nav,
    useFocusEffect: (cb: () => void | (() => void)) => {
      React.useEffect(cb, [cb]);
    },
  };
});

vi.mock('../../src/context/AppContext', () => ({
  useApp: () => buildAppMock(),
  AppProvider: ({ children }: { children: ReactNode }) => children as ReactNode,
}));

vi.mock('expo-image-picker', () => ({
  requestCameraPermissionsAsync: vi.fn(async () => ({ status: 'denied' })),
  launchCameraAsync: vi.fn(async () => ({ canceled: true, assets: [] })),
  requestMediaLibraryPermissionsAsync: vi.fn(async () => ({ status: 'denied' })),
  launchImageLibraryAsync: vi.fn(async () => ({ canceled: true, assets: [] })),
}));

const mockFsFile = vi.fn();
vi.mock('expo-file-system', () => ({
  Paths: { document: { uri: 'file:///doc/' } },
  File: class MockFile {
    uri: string;
    copy = vi.fn();
    exists = false;
    delete = vi.fn();
    constructor(uri: string) {
      this.uri = uri;
      mockFsFile(uri);
    }
  },
}));

const account: Account = { id: 1, user_id: 1, name: 'Wallet', is_total: 0 } as Account;
// space-separated names to make name sort deterministic
const catFood: Category = { id: 1, user_id: 1, name: 'Food', type: 'expense' } as Category;
const catHome: Category = { id: 2, user_id: 1, name: 'Home', type: 'expense' } as Category;
const catTravel: Category = { id: 3, user_id: 1, name: 'Travel', type: 'expense' } as Category;
const catIncome: Category = { id: 4, user_id: 1, name: 'Salary', type: 'income' } as Category;

function baseProps(overrides: Partial<UseTransactionFormProps> = {}): UseTransactionFormProps {
  return {
    initialType: 'expense',
    initialAccountId: 1,
    initialCategoryId: 1,
    initialReorderedCategory: null,
    initialDay: new Date(2026, 5, 15),
    initialComment: '',
    initialPhotos: [],
    errorTitle: 'Oops',
    errorMessage: 'Failed',
    onSubmit: vi.fn(async (_d: TransactionDraft, t: number[]) => {}),
    ...overrides,
  };
}

const originalRAF = globalThis.requestAnimationFrame;

async function setup(overrides: Partial<UseTransactionFormProps> = {}) {
  const props = baseProps(overrides);
  const { result } = await renderHook(() => useTransactionForm(props));
  return { result, props };
}

describe('useTransactionForm', () => {
  beforeEach(() => {
    mockGetCategoryUsageCounts.mockReset().mockResolvedValue([]);
    mockTagCreate.mockReset().mockResolvedValue({ id: 900, user_id: 1, name: 'NewTag', created_at: '2026-01-01 00:00:00' } as Tag);
    nav.goBack.mockClear();
    nav.navigate.mockClear();
    setConfig({ language: 'en' });
    setAppData({
      accounts: [account],
      categories: [catFood, catHome, catTravel, catIncome],
      categoriesById: new Map([
        [1, catFood],
        [2, catHome],
        [3, catTravel],
        [4, catIncome],
      ]),
      tags: [],
    });
    globalThis.requestAnimationFrame = ((cb: FrameRequestCallback) => {
      cb(Date.now());
      return 0;
    }) as typeof globalThis.requestAnimationFrame;
  });

  afterEach(() => {
    globalThis.requestAnimationFrame = originalRAF;
    setLanguage('en');
    resetAppStub();
    resetStub();
    vi.restoreAllMocks();
  });

  it('requires category, positive amount, day and account to submit', async () => {
    const { result } = await setup({
      initialAccountId: 1,
      initialCategoryId: 1,
      initialAmount: '12.5',
      initialDay: new Date(2026, 5, 15),
    });
    expect(result.current.canSubmit).toBe(true);
  });

  it('reports canSubmit false when the amount is missing', async () => {
    const { result } = await setup({
      initialAccountId: 1,
      initialCategoryId: 1,
      initialAmount: '',
    });
    expect(result.current.canSubmit).toBe(false);
  });

  it('reports canSubmit false when no account is selected', async () => {
    const { result } = await setup({
      initialAccountId: undefined,
      initialCategoryId: 1,
      initialAmount: '5',
    });
    expect(result.current.canSubmit).toBe(false);
  });

  it('parses the initial amount into a numeric value', async () => {
    const { result } = await setup({ initialAmount: '12.5' });
    expect(result.current.amountRaw).toBe('12.5');
    expect(result.current.numericAmount).toBe(12.5);
  });

  it('handleToggleTag toggles a selected tag', async () => {
    const { result } = await setup();
    await act(() => result.current.handleToggleTag(7));
    expect(result.current.selectedTags).toEqual([7]);
    await act(() => result.current.handleToggleTag(7));
    expect(result.current.selectedTags).toEqual([]);
  });

  it('orders tags by the saved Tags-screen sort and keeps that order while toggling', async () => {
    const beta = { id: 1, user_id: 1, name: 'Beta', created_at: '2026-01-01 00:00:00' } as Tag;
    const alpha = { id: 2, user_id: 1, name: 'Alpha', created_at: '2026-01-02 00:00:00' } as Tag;
    setAppData({ tags: [beta, alpha], tagUsage: new Map([[1, 5], [2, 1]]) });
    setConfig({ tagsSortBy: 'name', tagsSortDirection: 'asc' });
    const { result } = await setup();

    expect(result.current.tags.map(tag => tag.name)).toEqual(['Alpha', 'Beta']);
    await act(() => result.current.handleToggleTag(1));
    expect(result.current.selectedTags).toEqual([1]);
    expect(result.current.tags.map(tag => tag.name)).toEqual(['Alpha', 'Beta']);
  });

  it('orders tags by shared usage when the Tags screen sorts by usage', async () => {
    const alpha = { id: 1, user_id: 1, name: 'Alpha', created_at: '2026-01-01 00:00:00' } as Tag;
    const beta = { id: 2, user_id: 1, name: 'Beta', created_at: '2026-01-02 00:00:00' } as Tag;
    setAppData({ tags: [alpha, beta], tagUsage: new Map([[1, 1], [2, 5]]) });
    setConfig({ tagsSortBy: 'usage', tagsSortDirection: 'desc' });
    const { result } = await setup();

    expect(result.current.tags.map(tag => tag.name)).toEqual(['Beta', 'Alpha']);
  });

  it('handleSelectAccount selects the account and closes the modal', async () => {
    const { result } = await setup();
    await act(() => result.current.setModalAccountVisible(true));
    expect(result.current.modalAccountVisible).toBe(true);
    await act(() => result.current.handleSelectAccount(5));
    expect(result.current.accountId).toBe(5);
    expect(result.current.modalAccountVisible).toBe(false);
  });

  it('handleSelectDate sets the day and closes the calendar modal', async () => {
    const { result } = await setup();
    await act(() => result.current.setModalCalendarVisible(true));
    await act(() => result.current.handleSelectDate(new Date(2026, 7, 3)));
    expect(result.current.day.getDate()).toBe(3);
    expect(result.current.day.getMonth()).toBe(7);
    expect(result.current.modalCalendarVisible).toBe(false);
  });

  it('handleCreateTag creates a tag, refreshes and selects it', async () => {
    const { result } = await setup();
    setAppData({ tags: [] });
    let ok = false;
    await act(async () => {
      ok = await result.current.handleCreateTag('Travel');
    });
    expect(ok).toBe(true);
    expect(mockTagCreate).toHaveBeenCalledWith({ user_id: 1, name: 'Travel' });
    expect(getAppStub().refreshTags).toHaveBeenCalled();
    expect(result.current.selectedTags).toContain(900);
  });

  it('handleCreateTag returns false for a duplicate name', async () => {
    setAppData({ tags: [{ id: 5, user_id: 1, name: 'Travel', created_at: '2026-01-01 00:00:00' }] });
    const { result } = await setup();
    let ok = true;
    await act(async () => {
      ok = await result.current.handleCreateTag('travel');
    });
    expect(ok).toBe(false);
    expect(mockTagCreate).not.toHaveBeenCalled();
  });

  it('handleCreateTag returns false when creation fails', async () => {
    mockTagCreate.mockRejectedValue(new Error('db'));
    const { result } = await setup();
    let ok = true;
    await act(async () => {
      ok = await result.current.handleCreateTag('Travel');
    });
    expect(ok).toBe(false);
  });

  it('handleSubmit builds the draft, submits and navigates back', async () => {
    const { result, props } = await setup({ initialAmount: '9.99' });
    await act(() => result.current.handleToggleTag(3));
    await act(async () => {
      await result.current.handleSubmit();
    });

    expect(props.onSubmit).toHaveBeenCalledTimes(1);
    const [draft, tagIds] = (props.onSubmit as ReturnType<typeof vi.fn>).mock.calls[0];
    expect(draft).toMatchObject({
      account_id: 1,
      category_id: 1,
      type: 'expense',
      amount: 9.99,
      description: null,
      photo: null,
    });
    expect(draft.date).toMatch(/^2026-06-15/);
    expect(tagIds).toEqual([3]);
    expect(nav.goBack).toHaveBeenCalledTimes(1);
    expect(getAppStub().refresh).toHaveBeenCalled();
  });

  it('handleSubmit ignores a second call before the first render settles', async () => {
    let release!: () => void;
    const onSubmit = vi.fn(() => new Promise<void>((resolve) => { release = resolve; }));
    const { result } = await setup({ initialAmount: '9.99', onSubmit });

    let first!: Promise<void>;
    let second!: Promise<void>;
    await act(async () => {
      first = result.current.handleSubmit();
      second = result.current.handleSubmit();
      release();
      await Promise.all([first, second]);
    });

    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it('handleSubmit is guarded when canSubmit is false', async () => {
    const { result, props } = await setup({ initialAccountId: undefined });
    await act(async () => {
      await result.current.handleSubmit();
    });
    expect(props.onSubmit).not.toHaveBeenCalled();
    expect(nav.goBack).not.toHaveBeenCalled();
  });

  it('includes the recurrence draft on submit', async () => {
    const onSubmitRule = vi.fn(async (_d: TransactionDraft, _t: number[], _r: RecurrenceDraft) => {});
    const { result } = await setup({ initialAmount: '10', ruleMode: true, onSubmitRule });
    await act(() => result.current.setRepeatName('Rent'));
    await act(async () => {
      await result.current.handleSubmit();
    });

    expect(onSubmitRule).toHaveBeenCalledTimes(1);
    const [, , recurrence] = (onSubmitRule as ReturnType<typeof vi.fn>).mock.calls[0];
    expect(recurrence).toMatchObject({ name: 'Rent', frequency: 'monthly', interval: 1, endDate: null });
  });

  it('clears the end date when it is on/before the start date', async () => {
    const { result } = await setup({ initialAmount: '10', initialDay: new Date(2026, 5, 15), ruleMode: true });
    await act(() => result.current.setRepeatName('Rent'));

    // An end date on the start day is invalid and auto-cleared.
    await act(() => result.current.setRepeatEnd(new Date(2026, 5, 15)));
    expect(result.current.repeatEnd).toBeNull();

    // An end date strictly after the start day is kept.
    await act(() => result.current.setRepeatEnd(new Date(2026, 5, 16)));
    expect(result.current.repeatEnd).not.toBeNull();
    expect(result.current.canSubmit).toBe(true);
  });

  it('flags a fresh rule whose cursor still equals its start', async () => {
    const fresh = await setup({ ruleMode: true, initialRuleNextDue: '2026-10-30', initialDay: new Date(2026, 9, 30) });
    expect(fresh.result.current.ruleUnmaterialized).toBe(true);

    const started = await setup({ ruleMode: true, initialRuleNextDue: '2026-10-14', initialDay: new Date(2026, 9, 13) });
    expect(started.result.current.ruleUnmaterialized).toBe(false);
  });

  it('keeps a rule started when a future edit made next_due equal its start', async () => {
    const started = await setup({
      ruleMode: true,
      initialDay: new Date(2099, 9, 30),
      initialRuleNextDue: '2099-10-30',
      initialRuleOccurrenceDates: ['2099-10-27'],
      initialRepeatFrequency: 'daily',
      initialRepeatInterval: 1,
    });
    expect(started.result.current.ruleUnmaterialized).toBe(false);

    await act(() => started.result.current.setDay(new Date(2099, 9, 20)));
    expect(started.result.current.ruleStartMovedEarlier).toBe(true);
    expect(started.result.current.recurringPastAffected).toBe(false);
  });

  it('flags a started rule whose start date is moved earlier', async () => {
    const { result } = await setup({ ruleMode: true, initialRuleNextDue: '2026-10-14', initialDay: new Date(2026, 9, 13) });
    expect(result.current.ruleStartMovedEarlier).toBe(false);

    await act(() => result.current.setDay(new Date(2026, 9, 10)));
    expect(result.current.ruleStartMovedEarlier).toBe(true);
  });

  it('reports recurringPastAffected only for past-affecting fields (rule mode)', async () => {
    const { result } = await setup({
      ruleMode: true,
      initialAmount: '100',
      initialCategoryId: 1,
      initialComment: 'Rent',
    });
    expect(result.current.recurringPastAffected).toBe(false);

    // Timing-only change does not affect past occurrences.
    await act(() => result.current.setRepeatFrequency('yearly'));
    expect(result.current.recurringPastAffected).toBe(false);

    // Amount change does.
    await act(() => result.current.setAmountRaw('120'));
    expect(result.current.recurringPastAffected).toBe(true);

    // Reverting it clears the flag again.
    await act(() => result.current.setAmountRaw('100'));
    expect(result.current.recurringPastAffected).toBe(false);

    // Type change does.
    await act(() => result.current.setType('income'));
    expect(result.current.recurringPastAffected).toBe(true);
  });

  it('offers the past scope when the rule has a missed window (rule mode)', async () => {
    const past = await setup({
      ruleMode: true,
      initialAmount: '100',
      initialCategoryId: 1,
      initialRuleNextDue: '2000-01-01',
    });
    expect(past.result.current.recurringPastAffected).toBe(true);

    const future = await setup({
      ruleMode: true,
      initialAmount: '100',
      initialCategoryId: 1,
      initialRuleNextDue: '2999-01-01',
    });
    expect(future.result.current.recurringPastAffected).toBe(false);
  });

  it('only offers the past scope when the new schedule has something to back-fill', async () => {
    const base = {
      ruleMode: true,
      initialAmount: '100',
      initialCategoryId: 1,
      initialRepeatFrequency: 'daily' as const,
      initialRepeatInterval: 1,
      initialDay: new Date(2026, 8, 1),
      initialRuleNextDue: '2026-10-01',
    };

    // Finished: the cursor is past the (unchanged) end date → nothing to back-fill.
    const finished = await setup({ ...base, initialRepeatEnd: new Date(2026, 8, 30) });
    expect(finished.result.current.recurringPastAffected).toBe(false);

    // Extending the end date opens a window → back-fill.
    const extended = await setup({ ...base, initialRepeatEnd: new Date(2026, 9, 31) });
    expect(extended.result.current.recurringPastAffected).toBe(true);
  });

  it('requires a recurring name when repeat is on', async () => {
    const { result } = await setup({ initialAmount: '10', ruleMode: true });
    expect(result.current.repeatNameError).toBe('required');
    expect(result.current.canSubmit).toBe(false);

    await act(() => result.current.setRepeatName('Rent'));
    expect(result.current.repeatNameError).toBeNull();
    expect(result.current.canSubmit).toBe(true);
  });

  it('rejects a recurring name already used by another rule', async () => {
    const { result } = await setup({ initialAmount: '10', existingRepeatNames: ['Rent'], ruleMode: true });
    await act(() => result.current.setRepeatName('  rent '));
    expect(result.current.repeatNameError).toBe('taken');
    expect(result.current.canSubmit).toBe(false);

    await act(() => result.current.setRepeatName('Rent 2'));
    expect(result.current.repeatNameError).toBeNull();
  });

  it('loads category usage and orders visible categories by usage then name', async () => {
    mockGetCategoryUsageCounts.mockResolvedValue([
      { id: 2, name: 'Home', icon: 'home', color: '#fff', count: 9 },
      { id: 3, name: 'Travel', icon: 'plane', color: '#fff', count: 4 },
      { id: 1, name: 'Food', icon: 'fast', color: '#fff', count: 2 },
    ]);
    const { result } = await setup();
    await act(async () => {});
    // usage: 9, 4, 2 -> Home, Travel, Food
    expect(result.current.visibleCategories.map((c) => c.id)).toEqual([2, 3, 1]);
    expect(mockGetCategoryUsageCounts).toHaveBeenCalled();
  });

  it('orders zero-usage categories by their localized display name', async () => {
    const groceries: Category = { id: 3, user_id: 1, name: 'Groceries', type: 'expense' } as Category;
    const bebida: Category = { id: 40, user_id: 1, name: 'Bebida', type: 'expense' } as Category;
    setLanguage('es');
    setAppData({
      accounts: [account],
      categories: [bebida, groceries],
      categoriesById: new Map([[3, groceries], [40, bebida]]),
      tags: [],
    });
    const { result } = await setup({ initialCategoryId: 3 });

    expect(result.current.visibleCategories.map((c) => c.id)).toEqual([3, 40]);
  });

  it('pins the category picked in "More" even when it is outside the usage top 7', async () => {
    // AppContext hands categories over alphabetically (categoryRepo.list ORDER BY name),
    // while the grid ranks them by 90-day per-account usage. Family is early
    // alphabetically but unused here, so it must still end up in the first position.
    const names = ['Education', 'Family', 'Food', 'Groceries', 'Health', 'Home', 'Pets', 'Travel'];
    const alphabetical = names.map((name, index) =>
      ({ id: 20 + index, user_id: 1, name, type: 'expense' }) as Category,
    );
    const family = alphabetical[1];
    setAppData({ accounts: [account], categories: alphabetical, tags: [] });
    mockGetCategoryUsageCounts.mockResolvedValue(
      alphabetical
        .filter((c) => c.id !== family.id)
        .map((c, index) => ({ id: c.id, name: c.name, icon: 'home', color: '#fff', count: 10 - index })),
    );
    setPendingCategory(family.id, 'expense');

    const { result } = await setup({ initialCategoryId: null });
    await act(async () => {});

    expect(result.current.categoryId).toBe(family.id);
    expect(result.current.visibleCategories).toHaveLength(7);
    expect(result.current.visibleCategories[0].id).toBe(family.id);
  });

  it('pins a pending category that already ranks in the usage top 7', async () => {
    mockGetCategoryUsageCounts.mockResolvedValue([
      { id: 2, name: 'Home', icon: 'home', color: '#fff', count: 9 },
      { id: 3, name: 'Travel', icon: 'plane', color: '#fff', count: 4 },
      { id: 1, name: 'Food', icon: 'fast', color: '#fff', count: 2 },
    ]);
    setPendingCategory(3, 'expense');

    const { result } = await setup({ initialCategoryId: null });
    await act(async () => {});

    expect(result.current.visibleCategories.map((c) => c.id)).toEqual([3, 2, 1]);
  });

  describe('isDirty', () => {
    it('is false until a field actually changes', async () => {
      const { result } = await setup({ initialComment: 'coffee', initialAmount: '3.5' });
      expect(result.current.isDirty).toBe(false);

      // Equivalent values: extra whitespace / trailing zeros.
      await act(async () => { result.current.setComment('coffee  '); });
      await act(async () => { result.current.setAmountRaw('3.50'); });
      expect(result.current.isDirty).toBe(false);

      await act(async () => { result.current.setComment('tea'); });
      expect(result.current.isDirty).toBe(true);
    });

    it('flags an amount, category or day change', async () => {
      const { result } = await setup({ initialAmount: '10' });

      await act(async () => { result.current.setAmountRaw('11'); });
      expect(result.current.isDirty).toBe(true);
    });

    it('flags a tag change', async () => {
      const { result } = await setup({ initialTagIds: [1] });
      expect(result.current.isDirty).toBe(false);
      await act(async () => { result.current.handleToggleTag(2); });
      expect(result.current.isDirty).toBe(true);
    });

    it('does not count the tags the row already has as a change', async () => {
      const { result } = await setup({ initialTagIds: [11, 12] });

      expect(result.current.selectedTags).toEqual([11, 12]);
      expect(result.current.isDirty).toBe(false);

      // Adding and removing the same tag returns to the stored set.
      await act(async () => { result.current.handleToggleTag(3); });
      expect(result.current.isDirty).toBe(true);
      await act(async () => { result.current.handleToggleTag(3); });
      expect(result.current.isDirty).toBe(false);
    });
  });

  it('keeps a category created under the other type selected', async () => {
    // CreateCategoryScreen leaves the new category pending; it belongs to Income
    // while the form is on Expenses, and the type switch must not clear it.
    setPendingCategory(4, 'income');
    const { result } = await setup();
    await act(async () => {});

    expect(result.current.type).toBe('income');
    expect(result.current.categoryId).toBe(4);
  });

  it('drops the last-day anchor when the start date is no longer a month-end', async () => {
    const { result } = await setup({
      initialRepeatFrequency: 'monthly',
      initialRepeatLastDay: true,
      initialDay: new Date(2027, 1, 28), // Feb 28 of a non-leap year: still offered
    });
    await act(async () => {});
    expect(result.current.repeatLastDay).toBe(true);

    await act(async () => { result.current.handleSelectDate(new Date(2027, 4, 15)); });
    expect(result.current.repeatLastDay).toBe(false);
  });

  describe('rule edit save gate', () => {
    const ruleProps: Partial<UseTransactionFormProps> = {
      ruleMode: true,
      editing: true,
      initialAmount: '10',
      initialRepeatFrequency: 'monthly',
      initialRepeatInterval: 2,
      initialRepeatEnd: new Date(2026, 11, 31),
      initialRepeatName: 'Rent',
      initialRepeatLastDay: false,
      existingRepeatNames: [],
    };

    it('keeps Save disabled while the rule draft matches the loaded rule', async () => {
      const { result } = await setup(ruleProps);
      await act(async () => {});

      expect(result.current.isDirty).toBe(false);
      expect(result.current.canSubmit).toBe(false);
    });

    it('enables Save for every rule field and disables it again when reverted', async () => {
      const { result } = await setup(ruleProps);
      await act(async () => {});

      await act(async () => { result.current.setRepeatName('Rent 2'); });
      expect(result.current.canSubmit).toBe(true);
      await act(async () => { result.current.setRepeatName('Rent'); });
      expect(result.current.canSubmit).toBe(false);

      await act(async () => { result.current.setRepeatFrequency('weekly'); });
      expect(result.current.canSubmit).toBe(true);
      await act(async () => { result.current.setRepeatFrequency('monthly'); });
      expect(result.current.canSubmit).toBe(false);

      await act(async () => { result.current.setRepeatInterval(3); });
      expect(result.current.canSubmit).toBe(true);
      await act(async () => { result.current.setRepeatInterval(2); });
      expect(result.current.canSubmit).toBe(false);

      await act(async () => { result.current.setRepeatEnd(new Date(2027, 0, 31)); });
      expect(result.current.canSubmit).toBe(true);
      await act(async () => { result.current.setRepeatEnd(new Date(2026, 11, 31)); });
      expect(result.current.canSubmit).toBe(false);
    });

    it('ignores surrounding whitespace in the rule name', async () => {
      const { result } = await setup(ruleProps);
      await act(async () => {});

      await act(async () => { result.current.setRepeatName('  Rent  '); });
      expect(result.current.isDirty).toBe(false);
      expect(result.current.canSubmit).toBe(false);
    });

    it('counts ticking the last-day checkbox on a month-end date', async () => {
      const { result } = await setup({
        ...ruleProps,
        initialDay: new Date(2027, 1, 28),
        initialRepeatEnd: null,
      });
      await act(async () => {});

      await act(async () => { result.current.setRepeatLastDay(true); });
      expect(result.current.isDirty).toBe(true);
      expect(result.current.canSubmit).toBe(true);

      await act(async () => { result.current.setRepeatLastDay(false); });
      expect(result.current.canSubmit).toBe(false);
    });

    it('does not report a hidden last-day rule as changed on load', async () => {
      // A 31-based rule is last-day, but the control is hidden on the 31st: the flag
      // is cleared on load, and the rule must still look untouched.
      const { result } = await setup({
        ...ruleProps,
        initialDay: new Date(2026, 0, 31),
        initialRepeatLastDay: true,
      });
      await act(async () => {});

      expect(result.current.repeatLastDay).toBe(false);
      expect(result.current.isDirty).toBe(false);
      expect(result.current.canSubmit).toBe(false);
    });

    it('allows a scope-only save', async () => {
      const { result } = await setup({ ...ruleProps, repeatScope: 'futureAndPast' });
      await act(async () => {});

      expect(result.current.isDirty).toBe(false);
      expect(result.current.canSubmit).toBe(true);
    });
  });
});
