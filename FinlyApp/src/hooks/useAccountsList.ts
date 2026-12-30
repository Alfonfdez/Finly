import { useState, useMemo, useCallback } from 'react';
import { useConfig } from '../context/ConfigContext';
import { useApp } from '../context/AppContext';
import { useBalanceVisibility } from './useBalanceVisibility';
import { useSortPreference } from './useSortPreference';
import { useSelectAndSearch } from './useSelectAndSearch';
import { useBulkDelete } from './useBulkDelete';
import { useFocusLoad } from './useFocusLoad';
import { accountRepository } from '../database';
import { sanitizeDefaultAccounts } from '../database/configDefaults';
import { ERROR_PREFIXES } from '../utils/errors';
import { isTotalAccount } from '../database/helpers';
import { matchesAccountSearch } from '../utils/accountSearch';
import { ROUTES, USER_ID, type NavigationProp } from '../constants/types';
import { defaultAccountSortDirection, sortAccounts, type AccountWithBalance } from '../utils/accountSort';

export interface AccountListData {
  accounts: AccountWithBalance[];
  total: number;
}

const EMPTY_ACCOUNTS: AccountListData = { accounts: [], total: 0 };

export function useAccountsList(navigation: NavigationProp<'Accounts'>) {
  const { config, updateConfig } = useConfig();
  const { refreshAccounts, refresh } = useApp();

  const [guardVisible, setGuardVisible] = useState(false);
  const sortBy = config.accountsSortBy;
  const sortDirection = config.accountsSortDirection;
  const { isBalanceHidden, toggleReveal } = useBalanceVisibility(config.hideBalances);

  const loadData = useCallback(async (): Promise<AccountListData> => {
    const list = await accountRepository.list(USER_ID);
    const balanceById = new Map(
      (await accountRepository.getBalances()).map(b => [b.account_id, b.balance]),
    );
    const withBalance = list.map((account) => {
      if (isTotalAccount(account)) return { ...account, balance: 0 };
      return { ...account, balance: balanceById.get(account.id) ?? 0 };
    });
    const nonTotal = withBalance.filter(a => !isTotalAccount(a));
    const totalSum = nonTotal.reduce((sum, a) => sum + a.balance, 0);
    const result = withBalance.map(a => isTotalAccount(a) ? { ...a, balance: totalSum } : a);
    return { accounts: result, total: totalSum };
  }, []);

  const {
    data, setData, loading, error, retry,
  } = useFocusLoad(loadData, EMPTY_ACCOUNTS);
  const { accounts, total } = data;

  const nonTotalCount = useMemo(
    () => accounts.filter(a => !isTotalAccount(a)).length,
    [accounts],
  );

  const select = useSelectAndSearch<number>();
  const {
    searchActive, searchText,
    selectMode, selectedIds,
    toggleItem, exitSelectMode,
  } = select;

  const filteredAccounts = useMemo(() => {
    if (!searchText.trim()) return accounts;
    return accounts.filter(a => isTotalAccount(a) || matchesAccountSearch(a, searchText));
  }, [accounts, searchText]);

  // No memo: display names are localized, so the order must refresh with the language.
  const visibleAccounts = sortAccounts(filteredAccounts, sortBy, sortDirection);

  const visibleIds = useMemo(
    () => visibleAccounts.filter(a => !isTotalAccount(a)).map(a => a.id),
    [visibleAccounts],
  );

  const { handleToggleSort, handleToggleDirection } = useSortPreference({
    sortBy,
    sortDirection,
    defaultDirection: defaultAccountSortDirection,
    onChange: next => updateConfig({ accountsSortBy: next.by, accountsSortDirection: next.direction }),
  });

  const deleteAccounts = useCallback(async (ids: number[]) => {
    await accountRepository.deleteMany(ids);

    const deleted = new Set(ids);
    const remaining = accounts.filter(a => !deleted.has(a.id));
    const updates = sanitizeDefaultAccounts(config, remaining);
    if (Object.keys(updates).length > 0) {
      await updateConfig(updates);
    }
  }, [accounts, config, updateConfig]);

  const afterBulkDelete = useCallback(async () => {
    setData(await loadData());
    await refreshAccounts();
    refresh();
  }, [loadData, setData, refreshAccounts, refresh]);

  const {
    deleteModalVisible, busy: bulkDeleting, openDeleteModal, closeDeleteModal, confirmBulkDelete,
  } = useBulkDelete({
    selectedIds,
    visibleIds,
    exitSelectMode,
    deleteFn: deleteAccounts,
    afterDelete: afterBulkDelete,
    errorPrefix: ERROR_PREFIXES.accountsDelete,
  });

  const handleDeletePress = useCallback(() => {
    if (selectedIds.size >= nonTotalCount) {
      setGuardVisible(true);
      return;
    }
    openDeleteModal();
  }, [selectedIds.size, nonTotalCount, openDeleteModal]);

  const handleBulkDelete = useCallback(() => {
    const visible = new Set(visibleIds);
    const ids = [...selectedIds].filter(id => visible.has(id));
    if (ids.length === 0) {
      closeDeleteModal();
      return;
    }
    confirmBulkDelete();
  }, [selectedIds, visibleIds, closeDeleteModal, confirmBulkDelete]);

  const handleAccountPress = useCallback((item: AccountWithBalance) => {
    if (selectMode) {
      if (!isTotalAccount(item)) toggleItem(item.id);
      return;
    }
    navigation.navigate(ROUTES.modifyAccount, { accountId: item.id });
  }, [selectMode, toggleItem, navigation]);

  const searchingNoResults = searchActive && searchText.trim()
    && !filteredAccounts.some(a => !isTotalAccount(a));

  return {
    accounts,
    total,
    loading,
    error,
    retry,
    nonTotalCount,
    select,
    visibleAccounts,
    visibleIds,
    isBalanceHidden,
    toggleReveal,
    sortBy,
    sortDirection,
    handleToggleSort,
    handleToggleDirection,
    deleteModalVisible,
    bulkDeleting,
    closeDeleteModal,
    handleBulkDelete,
    guardVisible,
    setGuardVisible,
    handleDeletePress,
    handleAccountPress,
    searchingNoResults,
  };
}
