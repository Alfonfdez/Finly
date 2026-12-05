import { describe, expect, it, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react-native';
import { useTransactionWindow } from '../../src/context/useTransactionWindow';
import { TRANSACTION_TYPES } from '../../src/constants/types';
import type { Account, Transaction } from '../../src/database/types';

const mockList = vi.fn();
const mockGetTags = vi.fn();
const mockTotalByPeriod = vi.fn();
const mockGetBalances = vi.fn();

vi.mock('../../src/database', () => ({
  accountRepository: { getBalances: () => mockGetBalances() },
  transactionRepository: {
    list: (opts: unknown) => mockList(opts),
    getTagsByTransactionIds: (ids: number[]) => mockGetTags(ids),
    totalByPeriod: (accountId: number | null, type: unknown, start: string, end: string) =>
      mockTotalByPeriod(accountId, type, start, end),
  },
}));

const wallet: Account = {
  id: 1, user_id: 1, name: 'Wallet', initial_balance: 0, icon: 'wallet', color: '#22D3EE', is_total: 0, created_at: '2026-01-01',
};
const other: Account = { ...wallet, id: 2, name: 'Cash' };

const transaction: Transaction = {
  id: 1, account_id: 1, category_id: 1, type: TRANSACTION_TYPES.expense, amount: 10,
  description: null, photo: null, date: '2026-12-05', created_at: '2026-12-05', updated_at: null,
};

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
    version: 0,
  };
}

type WindowOptions = ReturnType<typeof baseOptions>;

function useWindow(props: WindowOptions) {
  return useTransactionWindow(props);
}

describe('useTransactionWindow', () => {
  beforeEach(() => {
    mockList.mockReset().mockResolvedValue([transaction]);
    mockGetTags.mockReset().mockResolvedValue([{ transaction_id: 1, tag_id: 9 }]);
    mockTotalByPeriod.mockReset().mockResolvedValue(0).mockResolvedValueOnce(100).mockResolvedValueOnce(40);
    mockGetBalances.mockReset().mockResolvedValue([{ account_id: 1, balance: 100 }, { account_id: 2, balance: 50 }]);
  });

  it('loads the window, tag links, totals and balances', async () => {
    const options = baseOptions();
    const { result } = await renderHook(() => useTransactionWindow(options));
    await act(async () => {});

    expect(result.current.transactions.map(t => t.id)).toEqual([1]);
    expect(result.current.tagsByTransaction.get(1)).toEqual([9]);
    expect(result.current.totalIncomeAll).toBe(100);
    expect(result.current.totalExpensesAll).toBe(40);
    expect(result.current.accountsWithBalance).toEqual([
      expect.objectContaining({ id: 1, balance: 100 }),
      expect.objectContaining({ id: 2, balance: 50 }),
    ]);
  });

  it('refetches when the version changes', async () => {
    const options = baseOptions();
    const { rerender } = await renderHook(useWindow, { initialProps: options });
    await act(async () => {});
    expect(mockList).toHaveBeenCalledTimes(1);

    await act(async () => { rerender({ ...options, version: 1 }); });
    expect(mockList).toHaveBeenCalledTimes(2);
  });

  it('keeps the last data when a refresh fails', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const options = baseOptions();
    const { result, rerender } = await renderHook(useWindow, { initialProps: options });
    await act(async () => {});
    expect(result.current.transactions).toHaveLength(1);

    mockList.mockRejectedValueOnce(new Error('boom'));
    await act(async () => { rerender({ ...options, version: 1 }); });

    expect(result.current.transactions).toHaveLength(1);
    expect(errorSpy).toHaveBeenCalled();
    errorSpy.mockRestore();
  });

  it('clears the window on demand', async () => {
    const options = baseOptions();
    const { result } = await renderHook(() => useTransactionWindow(options));
    await act(async () => {});
    expect(result.current.transactions).toHaveLength(1);

    await act(async () => { result.current.clear(); });
    expect(result.current.transactions).toEqual([]);
    expect(result.current.tagsByTransaction.size).toBe(0);
  });
});
