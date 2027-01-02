import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react-native';
import { Alert } from 'react-native';
import type { ReactNode } from 'react';
import { AppProvider, useApp } from '../../src/context/AppContext';
import { materializeDueRecurring } from '../../src/database/recurringService';
import { setConfig, resetStub } from '../component/helpers/configStub';
import { TRANSACTION_TYPES, UNTAGGED_ID } from '../../src/constants/types';
import type { Account, Category, Tag } from '../../src/database/types';

const mockAccountList = vi.fn();
const mockCategoryList = vi.fn();
const mockTagList = vi.fn();
const mockCategoryTotals = vi.fn();
const mockTotalByPeriod = vi.fn();
const mockGetBalances = vi.fn();
const mockCountByTagIdsMap = vi.fn(async (_ids: number[]): Promise<Record<number, number>> => ({}));
const mockAutoMerge = vi.fn(async () => ({ files: 0, freedBytes: 0 }));

vi.mock('../../src/database', () => ({
  accountRepository: {
    list: (userId: number) => mockAccountList(userId),
    getBalances: () => mockGetBalances(),
  },
  categoryRepository: {
    list: (userId: number) => mockCategoryList(userId),
  },
  tagRepository: {
    list: (userId: number) => mockTagList(userId),
  },
  transactionRepository: {
    categoryTotals: (accountId: number | null, start: string, end: string, tagIds?: number[]) =>
      mockCategoryTotals(accountId, start, end, tagIds),
    totalByPeriod: (accountId: number | null, type: unknown, start: unknown, end: unknown) =>
      mockTotalByPeriod(accountId, type, start, end),
    countByTagIdsMap: (ids: number[]) => mockCountByTagIdsMap(ids),
  },
  autoMergeDuplicatePhotos: () => mockAutoMerge(),
}));

vi.mock('../../src/database/recurringService', () => ({
  materializeDueRecurring: vi.fn(async () => 0),
}));

const walletAccount: Account = { id: 1, user_id: 1, name: 'Wallet', initial_balance: 0, icon: 'wallet', color: '#22D3EE', is_total: 0, created_at: '2026-01-01' };
const catFood: Category = { id: 1, user_id: 1, name: 'Food', icon: 'cart', color: '#ff0000', type: 'expense', created_at: '2026-01-01' };
const catTravel: Category = { id: 2, user_id: 1, name: 'Travel', icon: 'car', color: '#00ff00', type: 'expense', created_at: '2026-01-01' };

function wrapper({ children }: { children: ReactNode }) {
  return <AppProvider>{children}</AppProvider>;
}

describe('AppProvider', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAccountList.mockResolvedValue([walletAccount]);
    mockCategoryList.mockResolvedValue([catFood]);
    mockTagList.mockResolvedValue([]);
    mockCategoryTotals.mockResolvedValue(new Map());
    mockTotalByPeriod.mockResolvedValue(0);
    mockGetBalances.mockResolvedValue([{ account_id: 1, balance: 100 }]);
    mockCountByTagIdsMap.mockReset().mockResolvedValue({});
    mockAutoMerge.mockResolvedValue({ files: 0, freedBytes: 0 });
    resetStub();
  });

  afterEach(() => {
    resetStub();
  });

  it('loads accounts, categories and tags on mount and sets loading to false', async () => {
    const { result } = await renderHook(() => useApp(), { wrapper });
    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.accounts).toEqual([walletAccount]);
    expect(result.current.categories).toEqual([catFood]);
    expect(result.current.tags).toEqual([]);
    expect(mockAccountList).toHaveBeenCalled();
  });

  it('loads tag usage and refreshes it when transactions change', async () => {
    const tagA = { id: 10, user_id: 1, name: 'Work', created_at: '2026-01-01' } as Tag;
    const tagB = { id: 20, user_id: 1, name: 'Home', created_at: '2026-01-02' } as Tag;
    mockTagList.mockResolvedValue([tagA, tagB]);
    mockCountByTagIdsMap.mockResolvedValue({ 10: 3, 20: 1 });
    const { result } = await renderHook(() => useApp(), { wrapper });
    await waitFor(() => expect(result.current.tagUsage.get(10)).toBe(3));
    expect(result.current.tagUsage.get(20)).toBe(1);

    mockCountByTagIdsMap.mockResolvedValue({ 10: 4, 20: 1 });
    await act(async () => { result.current.refresh(); });
    await waitFor(() => expect(result.current.tagUsage.get(10)).toBe(4));
  });

  it('runs legacy duplicate photo cleanup once after loading and refreshes when files merge', async () => {
    mockAutoMerge.mockResolvedValueOnce({ files: 1, freedBytes: 10 });
    const { result } = await renderHook(() => useApp(), { wrapper });
    await waitFor(() => expect(result.current.loading).toBe(false));
    await waitFor(() => expect(mockAutoMerge).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(result.current.transactionsVersion).toBe(1));
  });

  it('does not reload reference data or re-materialize when a Home default changes', async () => {
    const { result } = await renderHook(() => useApp(), { wrapper });
    await waitFor(() => expect(result.current.loading).toBe(false));

    const listCalls = mockAccountList.mock.calls.length;
    const materializeCalls = vi.mocked(materializeDueRecurring).mock.calls.length;
    expect(materializeCalls).toBe(1);

    await act(async () => {
      setConfig({ homeDefaultPeriod: 'year' });
    });

    expect(result.current.activePeriod).toBe('year');
    expect(mockAccountList).toHaveBeenCalledTimes(listCalls);
    expect(vi.mocked(materializeDueRecurring).mock.calls.length).toBe(materializeCalls);
  });

  it('applies the home default account from the config', async () => {
    setConfig({ homeDefaultAccountId: 1 });
    const { result } = await renderHook(() => useApp(), { wrapper });
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.activeAccount).toEqual(walletAccount);
  });

  it('loads the category totals and computes accountsWithBalance', async () => {
    mockCategoryTotals.mockResolvedValue(new Map([
      [TRANSACTION_TYPES.expense, new Map([[1, 50]])],
    ]));
    const { result } = await renderHook(() => useApp(), { wrapper });
    await waitFor(() => expect(result.current.totalExpenses).toBe(50));
    expect(result.current.accountsWithBalance[0].balance).toBe(100);
  });

  it('switches the active type from the same aggregate without another query', async () => {
    mockCategoryTotals.mockResolvedValue(new Map([
      [TRANSACTION_TYPES.expense, new Map([[1, 10]])],
      [TRANSACTION_TYPES.income, new Map([[3, 20]])],
    ]));

    const { result } = await renderHook(() => useApp(), { wrapper });
    await waitFor(() => expect(result.current.totalExpenses).toBe(10));
    const callsBefore = mockCategoryTotals.mock.calls.length;

    await act(async () => { result.current.changeType(TRANSACTION_TYPES.income); });

    expect(result.current.totalIncome).toBe(20);
    expect(result.current.totalExpenses).toBe(0);
    expect(mockCategoryTotals.mock.calls.length).toBe(callsBefore);
  });

  it('refresh bumps the transactions version and triggers a re-fetch', async () => {
    const { result } = await renderHook(() => useApp(), { wrapper });
    await waitFor(() => expect(result.current.loading).toBe(false));
    const callsBefore = mockCategoryTotals.mock.calls.length;
    await act(async () => { await result.current.refresh(); });
    expect(result.current.transactionsVersion).toBe(1);
    expect(mockCategoryTotals.mock.calls.length).toBeGreaterThan(callsBefore);
  });

  it('activeCategories computes totals and percentages from the aggregate', async () => {
    mockCategoryList.mockResolvedValue([catFood, catTravel]);
    mockCategoryTotals.mockResolvedValue(new Map([
      [TRANSACTION_TYPES.expense, new Map([[1, 80], [2, 20]])],
    ]));

    const { result } = await renderHook(() => useApp(), { wrapper });
    await waitFor(() => expect(result.current.activeCategories.length).toBe(2));

    const food = result.current.activeCategories.find(c => c.id === 1)!;
    expect(food.total).toBe(80);
    expect(food.percentage).toBeCloseTo(80);

    const travel = result.current.activeCategories.find(c => c.id === 2)!;
    expect(travel.total).toBe(20);
    expect(travel.percentage).toBeCloseTo(20);
  });

  it('refreshes the active account object when its row changes', async () => {
    const { result } = await renderHook(() => useApp(), { wrapper });
    await waitFor(() => expect(result.current.loading).toBe(false));

    const renamed = { ...walletAccount, name: 'Renamed wallet', icon: 'cash-outline' };
    mockAccountList.mockResolvedValue([renamed]);
    await act(async () => { await result.current.refreshAccounts(); });

    expect(result.current.activeAccount?.name).toBe('Renamed wallet');
    expect(result.current.activeAccount?.icon).toBe('cash-outline');
  });

  it('keeps the selected Home period when the active account is deleted', async () => {
    const { result } = await renderHook(() => useApp(), { wrapper });
    await waitFor(() => expect(result.current.loading).toBe(false));

    await act(async () => { result.current.changePeriod('year'); });
    const replacement: Account = { ...walletAccount, id: 2, name: 'Savings' };
    mockAccountList.mockResolvedValue([replacement]);

    await act(async () => { await result.current.refreshAccounts(); });
    await waitFor(() => expect(result.current.activeAccount?.id).toBe(2));

    expect(result.current.activePeriod).toBe('year');
  });

  it('prunes a deleted tag from the Home filter', async () => {
    const tagA = { id: 10, user_id: 1, name: 'Work' } as Tag;
    const tagB = { id: 20, user_id: 1, name: 'Home' } as Tag;
    mockTagList.mockResolvedValue([tagA, tagB]);
    const { result } = await renderHook(() => useApp(), { wrapper });
    await waitFor(() => expect(result.current.loading).toBe(false));

    await act(async () => { result.current.toggleTagId(tagA.id); });
    expect(result.current.activeTagIds).toEqual([tagA.id]);

    mockTagList.mockResolvedValue([tagB]);
    await act(async () => { await result.current.refreshTags(); });

    expect(result.current.activeTagIds).toEqual([]);
  });

  it('keeps the untagged pseudo-filter when real tags disappear', async () => {
    const { result } = await renderHook(() => useApp(), { wrapper });
    await waitFor(() => expect(result.current.loading).toBe(false));

    await act(async () => { result.current.toggleTagId(UNTAGGED_ID); });
    mockTagList.mockResolvedValue([]);
    await act(async () => { await result.current.refreshTags(); });

    expect(result.current.activeTagIds).toEqual([UNTAGGED_ID]);
  });

  it('exposes a retry path when the initial load fails', async () => {
    mockAccountList.mockRejectedValueOnce(new Error('load failed'));
    const { result } = await renderHook(() => useApp(), { wrapper });
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.loadError).toBe(true);
    expect(result.current.activeAccount).toBeNull();

    mockAccountList.mockResolvedValue([walletAccount]);
    await act(async () => { await result.current.retryInitialLoad(); });
    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.loadError).toBe(false);
    expect(result.current.activeAccount).toEqual(walletAccount);
  });

  it('resetAll returns true on success and false when reloading fails', async () => {
    const { result } = await renderHook(() => useApp(), { wrapper });
    await waitFor(() => expect(result.current.loading).toBe(false));

    let ok = false;
    await act(async () => { ok = await result.current.resetAll({ notifyOnError: false }); });
    expect(ok).toBe(true);

    mockAccountList.mockRejectedValueOnce(new Error('reload failed'));
    await act(async () => { ok = await result.current.resetAll({ notifyOnError: false }); });
    expect(ok).toBe(false);
  });

  it('logs a background refresh failure without a modal', async () => {
    const alertSpy = vi.spyOn(Alert, 'alert').mockImplementation(() => {});
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { result } = await renderHook(() => useApp(), { wrapper });
    await waitFor(() => expect(result.current.loading).toBe(false));

    mockGetBalances.mockRejectedValueOnce(new Error('refresh failed'));
    await act(async () => { result.current.refresh(); });
    await waitFor(() => expect(errorSpy).toHaveBeenCalledWith(
      expect.stringContaining('Failed to refresh data'),
      expect.anything(),
    ));

    expect(alertSpy).not.toHaveBeenCalled();

    errorSpy.mockRestore();
    alertSpy.mockRestore();
  });

  it('starts the custom period at Jan 1 and the end of today', async () => {
    const { result } = await renderHook(() => useApp(), { wrapper });
    await waitFor(() => expect(result.current.loading).toBe(false));

    const { start, end } = result.current.customDate;
    expect(start.getMonth()).toBe(0);
    expect(start.getDate()).toBe(1);
    expect(start.getHours()).toBe(0);
    // The whole of today belongs to the range, not just the moment of loading.
    expect(end.getDate()).toBe(new Date().getDate());
    expect(end.getHours()).toBe(23);
    expect(end.getMinutes()).toBe(59);
  });
});
