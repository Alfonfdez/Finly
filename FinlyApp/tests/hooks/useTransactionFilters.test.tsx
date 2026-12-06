import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react-native';
import { useTransactionFilters } from '../../src/hooks/useTransactionFilters';
import type { Transaction, Account, Category, Tag } from '../../src/database/types';
import { TYPE_FILTERS, SORT_BY, SORT_DIRECTIONS, RECURRING_VIEWS, TRANSACTION_SORT_SCOPES } from '../../src/constants/types';
import { UNTAGGED_ID } from '../../src/database/helpers';
import { getConfigStub, resetStub, setConfig } from '../component/helpers/configStub';
import { setLanguage } from '../../src/i18n';

const getTagsByTransactionIds = vi.fn(async () => [] as { transaction_id: number; tag_id: number; name: string }[]);

vi.mock('../../src/database', () => ({
  transactionRepository: { getTagsByTransactionIds: () => getTagsByTransactionIds() },
}));

type Tx = Partial<Transaction> & Pick<Transaction, 'id' | 'date' | 'type' | 'amount' | 'account_id' | 'category_id'>;

function tx(id: number, overrides: Partial<Tx>): Transaction {
  return {
    id,
    user_id: 1,
    date: '2026-01-15 10:00:00',
    type: 'expense',
    amount: 100,
    account_id: 1,
    category_id: 1,
    description: '',
    created_at: '2026-01-15 10:00:00',
    updated_at: '2026-01-15 10:00:00',
    ...overrides,
  } as Transaction;
}

const account1: Account = { id: 1, user_id: 1, name: 'Wallet', icon: 'wallet', color: '#000', is_total: 0, initial_balance: 0, created_at: '' } as Account;
const account2: Account = { id: 2, user_id: 1, name: 'Cash', icon: 'cash', color: '#111', is_total: 0, initial_balance: 0, created_at: '' } as Account;
const totalAccount: Account = { id: 3, user_id: 1, name: 'Total', icon: 'logo', color: '#222', is_total: 1, initial_balance: 0, created_at: '' } as Account;

const category1: Category = { id: 1, user_id: 1, name: 'Food', icon: 'cart', color: '#fff', type: 'expense', created_at: '' } as Category;
const category2: Category = { id: 2, user_id: 1, name: 'Salary', icon: 'cash', color: '#eee', type: 'income', created_at: '' } as Category;

type Options = Parameters<typeof useTransactionFilters>[0];

function baseOptions(transactions: Transaction[]): Options {
  return {
    transactions,
    accounts: [account1, account2, totalAccount],
    activeAccount: null,
    categoriesById: new Map([[1, category1], [2, category2]]),
    sortScope: TRANSACTION_SORT_SCOPES.transactions,
  };
}

async function renderFilters(transactions: Transaction[], overrides: Partial<Options> = {}) {
  const options = baseOptions(transactions);
  const { result } = await renderHook(() => useTransactionFilters({ ...options, ...overrides }));
  await act(async () => {});
  return { result, options };
}

async function renderAll(transactions: Transaction[], overrides: Partial<Options> = {}) {
  return renderFilters(transactions, { activeAccount: totalAccount, ...overrides });
}

async function update(update: () => void) {
  await act(async () => {
    update();
  });
}

describe('useTransactionFilters', () => {
  beforeEach(() => {
    getTagsByTransactionIds.mockReset();
    getTagsByTransactionIds.mockResolvedValue([]);
    resetStub();
    setLanguage('en');
  });

  it('defaults selectedAccountId to the first non-total account', async () => {
    const { result } = await renderFilters([tx(1, {})]);
    expect(result.current.selectedAccountId).toBe(1);
    expect(result.current.isTotal).toBe(false);
  });

  it('selects the provided activeAccount and marks it total', async () => {
    const transactions = [tx(1, {})];
    const { result } = await renderFilters(transactions, { activeAccount: totalAccount });
    expect(result.current.selectedAccountId).toBe(3);
    expect(result.current.isTotal).toBe(true);
  });

  it('selectAccount updates the selected account and closes the modal', async () => {
    const { result } = await renderFilters([tx(1, {})]);
    await update(() => result.current.openAccountModal());
    expect(result.current.accountModalVisible).toBe(true);
    await update(() => result.current.selectAccount(2));
    expect(result.current.selectedAccountId).toBe(2);
    expect(result.current.accountModalVisible).toBe(false);
  });

  it('filters by account unless the total account is selected', async () => {
    const transactions = [
      tx(1, { id: 1, account_id: 1 }),
      tx(2, { id: 2, account_id: 2 }),
    ];
    const { result } = await renderFilters(transactions);
    expect(result.current.filtered.map(t => t.id)).toEqual([1]);

    await update(() => result.current.selectAccount(3));
    expect(result.current.filtered.map(t => t.id).sort()).toEqual([1, 2]);
  });

  it('filters by transaction type', async () => {
    const transactions = [
      tx(1, { id: 1, type: 'expense', account_id: 3 }),
      tx(2, { id: 2, type: 'income', account_id: 3 }),
    ];
    const { result } = await renderAll(transactions, { typeTab: TYPE_FILTERS.income });
    expect(result.current.filtered.map(t => t.id)).toEqual([2]);
  });

  it('includes all types when the type filter is "all"', async () => {
    const transactions = [
      tx(1, { id: 1, type: 'expense', account_id: 3 }),
      tx(2, { id: 2, type: 'income', account_id: 3 }),
    ];
    const { result } = await renderAll(transactions, { typeTab: TYPE_FILTERS.all });
    expect(result.current.filtered.map(t => t.id).sort()).toEqual([1, 2]);
  });

  it('shows recurring and one-time transactions by default', async () => {
    const transactions = [
      tx(1, { id: 1, account_id: 3, recurring_rule_id: 5 }),
      tx(2, { id: 2, account_id: 3 }),
    ];
    const { result } = await renderAll(transactions);
    expect(result.current.recurringView).toBe(RECURRING_VIEWS.all);
    expect(result.current.filtered.map(t => t.id).sort()).toEqual([1, 2]);
  });

  it('restores and persists the recurring view per screen', async () => {
    setConfig({
      transactionsRecurringView: RECURRING_VIEWS.oneTime,
      allTransactionsRecurringView: RECURRING_VIEWS.recurring,
    });
    const transactions = [
      tx(1, { id: 1, account_id: 3, recurring_rule_id: 5 }),
      tx(2, { id: 2, account_id: 3 }),
    ];

    const transactionsView = await renderFilters(transactions);
    expect(transactionsView.result.current.recurringView).toBe(RECURRING_VIEWS.oneTime);

    await update(() => transactionsView.result.current.setRecurringView(RECURRING_VIEWS.all));
    expect(getConfigStub().config.transactionsRecurringView).toBe(RECURRING_VIEWS.all);
    expect(getConfigStub().config.allTransactionsRecurringView).toBe(RECURRING_VIEWS.recurring);

    const allView = await renderFilters(transactions, {
      activeAccount: totalAccount,
      sortScope: TRANSACTION_SORT_SCOPES.allTransactions,
    });
    expect(allView.result.current.recurringView).toBe(RECURRING_VIEWS.recurring);
  });

  it('filters to recurring-generated transactions', async () => {
    const transactions = [
      tx(1, { id: 1, account_id: 3, recurring_rule_id: 5 }),
      tx(2, { id: 2, account_id: 3 }),
    ];
    const { result } = await renderAll(transactions);
    await update(() => result.current.setRecurringView(RECURRING_VIEWS.recurring));
    expect(result.current.filtered.map(t => t.id)).toEqual([1]);
  });

  it('filters to one-time (non-recurring) transactions', async () => {
    const transactions = [
      tx(1, { id: 1, account_id: 3, recurring_rule_id: 5 }),
      tx(2, { id: 2, account_id: 3 }),
    ];
    const { result } = await renderAll(transactions);
    await update(() => result.current.setRecurringView(RECURRING_VIEWS.oneTime));
    expect(result.current.filtered.map(t => t.id)).toEqual([2]);
  });

  it('filters by selected category ids', async () => {
    const transactions = [
      tx(1, { id: 1, category_id: 1, account_id: 3 }),
      tx(2, { id: 2, category_id: 2, account_id: 3 }),
    ];
    const { result } = await renderAll(transactions, { selectedCategoryIds: [1] });
    expect(result.current.filtered.map(t => t.id)).toEqual([1]);
  });

  it('filters by period date range', async () => {
    const transactions = [
      tx(1, { id: 1, date: '2026-01-10 00:00:00', account_id: 3 }),
      tx(2, { id: 2, date: '2026-02-10 00:00:00', account_id: 3 }),
    ];
    const { result } = await renderAll(transactions, {
      periodDates: { start: new Date(2026, 0, 1), end: new Date(2026, 0, 31) },
    });
    expect(result.current.filtered.map(t => t.id)).toEqual([1]);
  });

  it('includes a legacy date-only transaction on the first day of the period', async () => {
    const transactions = [
      tx(1, { id: 1, date: '2026-01-01', account_id: 3 }),
      tx(2, { id: 2, date: '2026-01-15 10:00:00', account_id: 3 }),
      tx(3, { id: 3, date: '2026-02-01', account_id: 3 }),
    ];
    const { result } = await renderAll(transactions, {
      periodDates: { start: new Date(2026, 0, 1), end: new Date(2026, 0, 31) },
    });
    expect(result.current.filtered.map(t => t.id).sort()).toEqual([1, 2]);
  });

  it('filters by a tag, including the untagged pseudo-tag', async () => {
    const transactions = [
      tx(1, { id: 1, account_id: 3 }),
      tx(2, { id: 2, account_id: 3 }),
    ];
    getTagsByTransactionIds.mockResolvedValue([
      { transaction_id: 1, tag_id: 10, name: 'Work' },
    ]);

    const { result } = await renderAll(transactions, { initialTagIds: [10] });
    expect(result.current.filtered.map(t => t.id)).toEqual([1]);
  });

  it('keeps only transactions with no tags when filtering by the untagged pseudo-tag', async () => {
    const transactions = [
      tx(1, { id: 1, account_id: 3 }),
      tx(2, { id: 2, account_id: 3 }),
    ];
    getTagsByTransactionIds.mockResolvedValue([
      { transaction_id: 1, tag_id: 10, name: 'Work' },
    ]);

    const { result } = await renderAll(transactions, { initialTagIds: [UNTAGGED_ID] });
    expect(result.current.filtered.map(t => t.id)).toEqual([2]);
  });

  it('filters by search term using category and tag context', async () => {
    const transactions = [
      tx(1, { id: 1, category_id: 1, account_id: 3 }),
      tx(2, { id: 2, category_id: 2, account_id: 3 }),
    ];
    const { result } = await renderAll(transactions, { searchTerm: 'Food', searchDebounceMs: 0 });
    expect(result.current.filtered.map(t => t.id)).toEqual([1]);
  });

  it('matches the localized default account name', async () => {
    setLanguage('es');
    const transactions = [
      tx(1, { id: 1, account_id: 1, description: 'Coffee' }),
      tx(2, { id: 2, account_id: 2, description: 'Coffee' }),
    ];
    const { result } = await renderAll(transactions, {
      accounts: [{ ...account1, name: 'My Wallet' }, account2, totalAccount],
      searchTerm: 'cartera',
      searchLanguage: 'es',
      searchDebounceMs: 0,
    });
    expect(result.current.filtered.map(t => t.id)).toEqual([1]);
  });

  it('composes every filter at once', async () => {
    const transactions = [
      tx(1, { id: 1, category_id: 1, account_id: 1, date: '2026-01-10 00:00:00', description: 'Lunch with the team' }),
      tx(2, { id: 2, category_id: 1, account_id: 1, date: '2026-01-20 00:00:00', description: 'Lunch alone' }),
      tx(3, { id: 3, category_id: 1, account_id: 1, date: '2026-02-10 00:00:00', description: 'Lunch with the team' }),
      tx(4, { id: 4, category_id: 2, account_id: 1, type: 'income', date: '2026-01-15 00:00:00', description: 'Lunch with the team' }),
      tx(5, { id: 5, category_id: 1, account_id: 2, date: '2026-01-15 00:00:00', description: 'Lunch with the team' }),
      tx(6, { id: 6, category_id: 1, account_id: 1, date: '2026-01-15 00:00:00', description: 'Lunch with the team' }),
    ];
    getTagsByTransactionIds.mockResolvedValue([
      { transaction_id: 1, tag_id: 10, name: 'Work' },
      { transaction_id: 2, tag_id: 10, name: 'Work' },
      { transaction_id: 3, tag_id: 10, name: 'Work' },
      { transaction_id: 4, tag_id: 10, name: 'Work' },
      { transaction_id: 5, tag_id: 10, name: 'Work' },
    ]);

    const { result } = await renderFilters(transactions, {
      activeAccount: account1,
      typeTab: TYPE_FILTERS.expense,
      selectedCategoryIds: [1],
      initialTagIds: [10],
      searchTerm: 'team',
      searchDebounceMs: 0,
      periodDates: { start: new Date(2026, 0, 1), end: new Date(2026, 0, 31) },
    });

    // Only #1 is an expense, in Food, in Wallet, tagged Work, matching 'team' in January.
    expect(result.current.filtered.map(t => t.id)).toEqual([1]);
  });

  it('debounces typing and clears immediately', async () => {
    const transactions = [
      tx(1, { id: 1, description: 'Rent' }),
      tx(2, { id: 2, description: 'Coffee' }),
    ];
    const options = { ...baseOptions(transactions), activeAccount: totalAccount };

    const { result, rerender } = await renderHook(
      (props: { term: string }) => useTransactionFilters({
        ...options,
        searchTerm: props.term,
        searchDebounceMs: 50,
      }),
      { initialProps: { term: '' } },
    );
    await act(async () => {});
    expect(result.current.filtered.map(t => t.id)).toEqual([2, 1]);

    await act(async () => { rerender({ term: 'rent' }); });
    // Not applied before the delay.
    expect(result.current.filtered.map(t => t.id)).toEqual([2, 1]);

    await waitFor(() => expect(result.current.filtered.map(t => t.id)).toEqual([1]));

    // Clearing bypasses the delay.
    await act(async () => { rerender({ term: '' }); });
    expect(result.current.filtered.map(t => t.id)).toEqual([2, 1]);
  });

  it('sorts by date descending by default', async () => {
    const transactions = [
      tx(1, { id: 1, date: '2026-01-10 00:00:00', account_id: 3 }),
      tx(2, { id: 2, date: '2026-02-10 00:00:00', account_id: 3 }),
    ];
    const { result } = await renderAll(transactions);
    expect(result.current.filtered.map(t => t.id)).toEqual([2, 1]);
  });

  it('breaks sort ties by id in the active direction, like the SQL lists', async () => {
    const transactions = [
      tx(1, { id: 1, amount: 20, date: '2026-01-10 00:00:00', account_id: 3 }),
      tx(2, { id: 2, amount: 20, date: '2026-01-10 00:00:00', account_id: 3 }),
    ];
    const { result } = await renderAll(transactions, {
      sortScope: TRANSACTION_SORT_SCOPES.allTransactions,
    });

    // Equal date/amount: the default date desc falls back to id desc.
    expect(result.current.filtered.map(t => t.id)).toEqual([2, 1]);

    setConfig({ allTransactionsSortBy: SORT_BY.amount, allTransactionsSortDirection: SORT_DIRECTIONS.asc });
    expect(result.current.filtered.map(t => t.id)).toEqual([1, 2]);

    await update(() => result.current.handleToggleDirection());
    expect(result.current.filtered.map(t => t.id)).toEqual([2, 1]);
  });

  it('reads and persists the sort preference of its own list', async () => {
    setConfig({ allTransactionsSortBy: SORT_BY.amount, allTransactionsSortDirection: SORT_DIRECTIONS.asc });
    const transactions = [
      tx(1, { id: 1, amount: 150, account_id: 3 }),
      tx(2, { id: 2, amount: 50, account_id: 3 }),
    ];
    const { result } = await renderFilters(transactions, {
      activeAccount: totalAccount,
      sortScope: TRANSACTION_SORT_SCOPES.allTransactions,
    });

    expect(result.current.sortBy).toBe(SORT_BY.amount);
    expect(result.current.sortDirection).toBe(SORT_DIRECTIONS.asc);
    expect(result.current.filtered.map(t => t.id)).toEqual([2, 1]);

    await update(() => result.current.handleToggleDirection());
    expect(result.current.sortDirection).toBe(SORT_DIRECTIONS.desc);
    expect(result.current.filtered.map(t => t.id)).toEqual([1, 2]);
    expect(getConfigStub().updateConfig).toHaveBeenCalledWith({
      allTransactionsSortBy: SORT_BY.amount,
      allTransactionsSortDirection: SORT_DIRECTIONS.desc,
    });
  });
  it('handleToggleSort switches field and toggles direction', async () => {
    const transactions = [
      tx(1, { id: 1, amount: 50, account_id: 3 }),
      tx(2, { id: 2, amount: 150, account_id: 3 }),
    ];
    const { result } = await renderAll(transactions);

    await update(() => result.current.handleToggleSort(SORT_BY.amount));
    expect(result.current.sortBy).toBe(SORT_BY.amount);
    expect(result.current.sortDirection).toBe(SORT_DIRECTIONS.desc);
    expect(result.current.filtered.map(t => t.id)).toEqual([2, 1]);
    expect(getConfigStub().updateConfig).toHaveBeenLastCalledWith({
      transactionsSortBy: SORT_BY.amount,
      transactionsSortDirection: SORT_DIRECTIONS.desc,
    });

    await update(() => result.current.handleToggleSort(SORT_BY.amount));
    expect(result.current.sortDirection).toBe(SORT_DIRECTIONS.asc);
    expect(result.current.filtered.map(t => t.id)).toEqual([1, 2]);
    expect(getConfigStub().updateConfig).toHaveBeenLastCalledWith({
      transactionsSortBy: SORT_BY.amount,
      transactionsSortDirection: SORT_DIRECTIONS.asc,
    });
  });

  it('persists field changes in the allTransactions scope', async () => {
    const transactions = [
      tx(1, { id: 1, amount: 50, account_id: 3 }),
      tx(2, { id: 2, amount: 150, account_id: 3 }),
    ];
    const { result } = await renderFilters(transactions, {
      activeAccount: totalAccount,
      sortScope: TRANSACTION_SORT_SCOPES.allTransactions,
    });

    await update(() => result.current.handleToggleSort(SORT_BY.amount));

    expect(result.current.sortBy).toBe(SORT_BY.amount);
    expect(result.current.sortDirection).toBe(SORT_DIRECTIONS.desc);
    expect(getConfigStub().updateConfig).toHaveBeenLastCalledWith({
      allTransactionsSortBy: SORT_BY.amount,
      allTransactionsSortDirection: SORT_DIRECTIONS.desc,
    });
  });

  it('handleClearTagFilter resets the local tag selection', async () => {
    const { result } = await renderFilters([tx(1, {})], { initialTagIds: [10] });
    expect(result.current.localTagIds).toEqual([10]);

    await update(() => result.current.handleClearTagFilter());
    expect(result.current.localTagIds).toEqual([]);
  });

  it('re-applies the route tag selection when it changes', async () => {
    const transactions = [tx(1, {})];
    const { result, rerender } = await renderHook(
      (props: { initialTagIds: number[] }) => useTransactionFilters({
        ...baseOptions(transactions),
        initialTagIds: props.initialTagIds,
      }),
      { initialProps: { initialTagIds: [10] } },
    );
    await act(async () => {});
    expect(result.current.localTagIds).toEqual([10]);

    // Navigating here again with another tag set must replace the previous one.
    await act(async () => { rerender({ initialTagIds: [20] }); });
    expect(result.current.localTagIds).toEqual([20]);

    await act(async () => { rerender({ initialTagIds: [] }); });
    expect(result.current.localTagIds).toEqual([]);
  });

  it('prunes a local tag filter when the tag disappears', async () => {
    const tagA = { id: 10, user_id: 1, name: 'Work' } as Tag;
    const transactions = [tx(1, {})];
    const { result, rerender } = await renderHook(
      (props: { tags: Tag[] }) => useTransactionFilters({
        ...baseOptions(transactions),
        initialTagIds: [10],
        tags: props.tags,
      }),
      { initialProps: { tags: [tagA] } },
    );
    await act(async () => {});
    expect(result.current.localTagIds).toEqual([10]);

    await act(async () => { rerender({ tags: [] }); });
    expect(result.current.localTagIds).toEqual([]);
  });

  it('does not prune route tags while the tag list is still loading', async () => {
    const transactions = [tx(1, {})];
    const { result, rerender } = await renderHook(
      (props: { tagsLoaded: boolean }) => useTransactionFilters({
        ...baseOptions(transactions),
        initialTagIds: [10],
        tags: [],
        tagsLoaded: props.tagsLoaded,
      }),
      { initialProps: { tagsLoaded: false } },
    );
    await act(async () => {});
    expect(result.current.localTagIds).toEqual([10]);

    await act(async () => { rerender({ tagsLoaded: true }); });
    expect(result.current.localTagIds).toEqual([]);
  });

  it('falls back to a valid account when the selected account disappears', async () => {
    const transactions = [
      tx(1, { id: 1, account_id: 1 }),
      tx(2, { id: 2, account_id: 2 }),
    ];
    const { result, rerender } = await renderHook(
      (props: { accounts: Account[] }) => useTransactionFilters({
        ...baseOptions(transactions),
        accounts: props.accounts,
      }),
      { initialProps: { accounts: [account1, account2, totalAccount] } },
    );
    await act(async () => {});
    expect(result.current.selectedAccountId).toBe(1);
    expect(result.current.filtered.map(t => t.id)).toEqual([1]);

    // The account list is still loading: keep the current selection.
    await act(async () => { rerender({ accounts: [] }); });
    expect(result.current.selectedAccountId).toBe(1);

    // The filtered account is gone: fall back to the first regular account.
    await act(async () => { rerender({ accounts: [account2, totalAccount] }); });
    expect(result.current.selectedAccountId).toBe(2);
    expect(result.current.filtered.map(t => t.id)).toEqual([2]);

    // Only Total remains: show every account instead of an empty list.
    await act(async () => { rerender({ accounts: [totalAccount] }); });
    expect(result.current.selectedAccountId).toBe(3);
    expect(result.current.isTotal).toBe(true);
    expect(result.current.filtered.map(t => t.id).sort()).toEqual([1, 2]);
  });

  it('groups filtered transactions into sections by date', async () => {
    const transactions = [
      tx(1, { id: 1, date: '2026-01-10 10:00:00', account_id: 3 }),
      tx(2, { id: 2, date: '2026-01-10 12:00:00', account_id: 3 }),
      tx(3, { id: 3, date: '2026-01-11 09:00:00', account_id: 3 }),
    ];
    const { result } = await renderAll(transactions);
    const sectionDates = result.current.sections.map(s => s.date);
    expect(sectionDates).toEqual(['2026-01-11', '2026-01-10']);
    expect(result.current.sections[0].data.map(t => t.id)).toEqual([3]);
    expect(result.current.sections[1].data.map(t => t.id)).toEqual([2, 1]);
  });
});
