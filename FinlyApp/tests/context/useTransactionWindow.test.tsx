import { describe, expect, it, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react-native';
import { useTransactionWindow } from '../../src/context/useTransactionWindow';
import { TRANSACTION_TYPES } from '../../src/constants/types';
import type { Account } from '../../src/database/types';

const mockCategoryTotals = vi.fn();
const mockTotalByPeriod = vi.fn();
const mockGetBalances = vi.fn();

vi.mock('../../src/database', () => ({
  accountRepository: { getBalances: () => mockGetBalances() },
  transactionRepository: {
    categoryTotals: (accountId: number | null, start: string, end: string, tagIds?: number[]) =>
      mockCategoryTotals(accountId, start, end, tagIds),
    totalByPeriod: (accountId: number | null, type: unknown, start: string, end: string) =>
      mockTotalByPeriod(accountId, type, start, end),
  },
}));

const wallet: Account = {
  id: 1, user_id: 1, name: 'Wallet', initial_balance: 0, icon: 'wallet', color: '#22D3EE', is_total: 0, created_at: '2026-01-01',
};
const other: Account = { ...wallet, id: 2, name: 'Cash' };

// One stable object: a fresh `accounts`/`customDate` on every render would re-run the
// effect forever (the hook compares them by reference).
function baseOptions() {
  return {
    activeAccount: wallet,
    accounts: [wallet, other],
    activePeriod: 'month' as const,
    selectedDate: new Date(2026, 11, 5),
    customDate: { start: new Date(2026, 0, 1), end: new Date(2026, 11, 31) },
    firstDayOfWeek: 1 as const,
    activeTagIds: [] as number[],
    version: 0,
  };
}

type WindowOptions = ReturnType<typeof baseOptions>;

function useWindow(props: WindowOptions) {
  return useTransactionWindow(props);
}

describe('useTransactionWindow', () => {
  beforeEach(() => {
    mockCategoryTotals.mockReset().mockResolvedValue(new Map([
      [TRANSACTION_TYPES.expense, new Map([[1, 10]])],
    ]));
    mockTotalByPeriod.mockReset().mockResolvedValue(0).mockResolvedValueOnce(100).mockResolvedValueOnce(40);
    mockGetBalances.mockReset().mockResolvedValue([{ account_id: 1, balance: 100 }, { account_id: 2, balance: 50 }]);
  });

  it('loads the category totals, lifetime totals and balances', async () => {
    const options = baseOptions();
    const { result } = await renderHook(() => useTransactionWindow(options));
    await act(async () => {});

    expect(result.current.categoryTotals.get(TRANSACTION_TYPES.expense)?.get(1)).toBe(10);
    expect(result.current.totalIncomeAll).toBe(100);
    expect(result.current.totalExpensesAll).toBe(40);
    expect(result.current.accountsWithBalance).toEqual([
      expect.objectContaining({ id: 1, balance: 100 }),
      expect.objectContaining({ id: 2, balance: 50 }),
    ]);
    // One aggregate query for the window; the rows are never loaded.
    expect(mockCategoryTotals).toHaveBeenCalledWith(
      1,
      '2026-12-01 00:00:00',
      '2026-12-31 23:59:59',
      undefined,
    );
  });

  it('refetches when the version changes', async () => {
    const options = baseOptions();
    const { rerender } = await renderHook(useWindow, { initialProps: options });
    await act(async () => {});
    expect(mockCategoryTotals).toHaveBeenCalledTimes(1);

    await act(async () => { rerender({ ...options, version: 1 }); });
    expect(mockCategoryTotals).toHaveBeenCalledTimes(2);
  });

  it('refetches with the active tag filter', async () => {
    const options = baseOptions();
    const { rerender } = await renderHook(useWindow, { initialProps: options });
    await act(async () => {});

    await act(async () => { rerender({ ...options, activeTagIds: [9] }); });

    expect(mockCategoryTotals).toHaveBeenLastCalledWith(
      1,
      '2026-12-01 00:00:00',
      '2026-12-31 23:59:59',
      [9],
    );
  });

  it('keeps the last data when a refresh fails', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const options = baseOptions();
    const { result, rerender } = await renderHook(useWindow, { initialProps: options });
    await act(async () => {});
    expect(result.current.categoryTotals.get(TRANSACTION_TYPES.expense)?.get(1)).toBe(10);

    mockCategoryTotals.mockRejectedValueOnce(new Error('boom'));
    await act(async () => { rerender({ ...options, version: 1 }); });

    expect(result.current.categoryTotals.get(TRANSACTION_TYPES.expense)?.get(1)).toBe(10);
    expect(errorSpy).toHaveBeenCalled();
    errorSpy.mockRestore();
  });

  it('clears the window on demand', async () => {
    const options = baseOptions();
    const { result } = await renderHook(() => useTransactionWindow(options));
    await act(async () => {});
    expect(result.current.categoryTotals.size).toBe(1);

    await act(async () => { result.current.clear(); });
    expect(result.current.categoryTotals.size).toBe(0);
  });
});
