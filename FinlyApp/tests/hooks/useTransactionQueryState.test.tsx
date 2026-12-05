import { describe, it, expect, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react-native';
import { useTransactionQueryState } from '../../src/hooks/useTransactionQueryState';
import type { Account, Tag } from '../../src/database/types';
import {
  SORT_BY,
  SORT_DIRECTIONS,
  RECURRING_VIEWS,
  TRANSACTION_SORT_SCOPES,
} from '../../src/constants/types';
import { UNTAGGED_ID } from '../../src/database/helpers';
import { getConfigStub, resetStub, setConfig } from '../component/helpers/configStub';

const account1: Account = { id: 1, user_id: 1, name: 'Wallet', icon: 'wallet', color: '#000', is_total: 0, initial_balance: 0, created_at: '' } as Account;
const account2: Account = { id: 2, user_id: 1, name: 'Cash', icon: 'cash', color: '#111', is_total: 0, initial_balance: 0, created_at: '' } as Account;
const totalAccount: Account = { id: 3, user_id: 1, name: 'Total', icon: 'logo', color: '#222', is_total: 1, initial_balance: 0, created_at: '' } as Account;

type Options = Parameters<typeof useTransactionQueryState>[0];

function baseOptions(): Options {
  return {
    accounts: [account1, account2, totalAccount],
    activeAccount: null,
    sortScope: TRANSACTION_SORT_SCOPES.transactions,
  };
}

async function renderState(overrides: Partial<Options> = {}) {
  const { result, rerender } = await renderHook(
    (props: Options) => useTransactionQueryState(props),
    { initialProps: { ...baseOptions(), ...overrides } },
  );
  await act(async () => {});
  return { result, rerender };
}

async function update(handler: () => void) {
  await act(async () => {
    handler();
  });
}

describe('useTransactionQueryState', () => {
  beforeEach(() => {
    resetStub();
  });

  it('defaults to the first non-total account and detects Total', async () => {
    const { result } = await renderState();
    expect(result.current.selectedAccountId).toBe(1);
    expect(result.current.isTotal).toBe(false);

    const total = await renderState({ activeAccount: totalAccount });
    expect(total.result.current.selectedAccountId).toBe(3);
    expect(total.result.current.isTotal).toBe(true);
  });

  it('selectAccount updates the selection and closes the modal', async () => {
    const { result } = await renderState();
    await update(() => result.current.openAccountModal());
    expect(result.current.accountModalVisible).toBe(true);

    await update(() => result.current.selectAccount(2));
    expect(result.current.selectedAccountId).toBe(2);
    expect(result.current.accountModalVisible).toBe(false);

    await update(() => result.current.openAccountModal());
    await update(() => result.current.closeAccountModal());
    expect(result.current.accountModalVisible).toBe(false);
  });

  it('falls back to a valid account when the selected one disappears', async () => {
    const { result, rerender } = await renderState();
    expect(result.current.selectedAccountId).toBe(1);

    // Still loading: keep the current selection.
    await act(async () => { rerender({ ...baseOptions(), accounts: [] }); });
    expect(result.current.selectedAccountId).toBe(1);

    // The filtered account is gone: fall back to the first regular account.
    await act(async () => { rerender({ ...baseOptions(), accounts: [account2, totalAccount] }); });
    expect(result.current.selectedAccountId).toBe(2);

    // Only Total remains: show every account instead of an empty list.
    await act(async () => { rerender({ ...baseOptions(), accounts: [totalAccount] }); });
    expect(result.current.selectedAccountId).toBe(3);
    expect(result.current.isTotal).toBe(true);
  });

  it('reads and persists the sort preference of its own scope', async () => {
    setConfig({ allTransactionsSortBy: SORT_BY.amount, allTransactionsSortDirection: SORT_DIRECTIONS.asc });
    const { result } = await renderState({
      activeAccount: totalAccount,
      sortScope: TRANSACTION_SORT_SCOPES.allTransactions,
    });

    expect(result.current.sortBy).toBe(SORT_BY.amount);
    expect(result.current.sortDirection).toBe(SORT_DIRECTIONS.asc);

    await update(() => result.current.handleToggleDirection());
    expect(result.current.sortDirection).toBe(SORT_DIRECTIONS.desc);
    expect(getConfigStub().updateConfig).toHaveBeenCalledWith({
      allTransactionsSortBy: SORT_BY.amount,
      allTransactionsSortDirection: SORT_DIRECTIONS.desc,
    });
  });

  it('handleToggleSort switches field in the transactions scope', async () => {
    const { result } = await renderState();

    await update(() => result.current.handleToggleSort(SORT_BY.amount));
    expect(result.current.sortBy).toBe(SORT_BY.amount);
    expect(result.current.sortDirection).toBe(SORT_DIRECTIONS.desc);
    expect(getConfigStub().updateConfig).toHaveBeenLastCalledWith({
      transactionsSortBy: SORT_BY.amount,
      transactionsSortDirection: SORT_DIRECTIONS.desc,
    });

    // Tapping the active field flips its direction.
    await update(() => result.current.handleToggleSort(SORT_BY.amount));
    expect(result.current.sortDirection).toBe(SORT_DIRECTIONS.asc);
  });

  it('restores and persists the recurring view per scope', async () => {
    setConfig({
      transactionsRecurringView: RECURRING_VIEWS.oneTime,
      allTransactionsRecurringView: RECURRING_VIEWS.recurring,
    });

    const transactionsView = await renderState();
    expect(transactionsView.result.current.recurringView).toBe(RECURRING_VIEWS.oneTime);
    await update(() => transactionsView.result.current.setRecurringView(RECURRING_VIEWS.all));
    expect(getConfigStub().config.transactionsRecurringView).toBe(RECURRING_VIEWS.all);
    expect(getConfigStub().config.allTransactionsRecurringView).toBe(RECURRING_VIEWS.recurring);

    const allView = await renderState({
      activeAccount: totalAccount,
      sortScope: TRANSACTION_SORT_SCOPES.allTransactions,
    });
    expect(allView.result.current.recurringView).toBe(RECURRING_VIEWS.recurring);
  });

  it('re-applies the route tag selection when it changes', async () => {
    const { result, rerender } = await renderState({ initialTagIds: [10] });
    expect(result.current.localTagIds).toEqual([10]);

    await act(async () => { rerender({ ...baseOptions(), initialTagIds: [20] }); });
    expect(result.current.localTagIds).toEqual([20]);

    // An in-screen toggle wins until the params change again.
    await update(() => result.current.handleToggleTag(30));
    expect(result.current.localTagIds).toEqual([20, 30]);
    await update(() => result.current.handleClearTagFilter());
    expect(result.current.localTagIds).toEqual([]);
  });

  it('prunes a deleted tag but keeps the untagged pseudo-tag', async () => {
    const tagA = { id: 10, user_id: 1, name: 'Work' } as Tag;
    const { result, rerender } = await renderState({ initialTagIds: [10], tags: [tagA] });
    expect(result.current.localTagIds).toEqual([10]);

    await act(async () => { rerender({ ...baseOptions(), initialTagIds: [10], tags: [tagA] }); });
    expect(result.current.localTagIds).toEqual([10]);

    await act(async () => { rerender({ ...baseOptions(), initialTagIds: [10, UNTAGGED_ID], tags: [tagA] }); });
    expect(result.current.localTagIds).toEqual([10, UNTAGGED_ID]);

    await act(async () => { rerender({ ...baseOptions(), initialTagIds: [10, UNTAGGED_ID], tags: [] }); });
    expect(result.current.localTagIds).toEqual([UNTAGGED_ID]);
  });

  it('does not prune route tags while the tag list is still loading', async () => {
    const { result, rerender } = await renderState({
      initialTagIds: [10],
      tags: [],
      tagsLoaded: false,
    });
    expect(result.current.localTagIds).toEqual([10]);

    await act(async () => {
      rerender({ ...baseOptions(), initialTagIds: [10], tags: [], tagsLoaded: true });
    });
    expect(result.current.localTagIds).toEqual([]);
  });
});
