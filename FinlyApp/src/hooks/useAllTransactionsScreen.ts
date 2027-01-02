import { useState, useMemo, useCallback } from 'react';
import { useApp } from '../context/AppContext';
import { useConfig } from '../context/ConfigContext';
import { useBalanceVisibility } from './useBalanceVisibility';
import { useRecurringRuleNames } from './useRecurringRuleNames';
import { useSelectAndSearch } from './useSelectAndSearch';
import { useTagOrder } from './useTagOrder';
import { usePaginatedTransactionListScreen } from './usePaginatedTransactionListScreen';
import { usePeriodNavigation } from './usePeriodNavigation';
import { useAllTransactionsCategoryFilter } from './useAllTransactionsCategoryFilter';
import { TRANSACTION_SORT_SCOPES, TYPE_FILTERS, type NavigationProp, type TransactionTypeFilter } from '../constants/types';
import { transactionRepository } from '../database';
import { resolvePeriodRange } from '../utils/dateMath';
import { showErrorAlert } from '../utils/errors';

/** State, filters and handlers for AllTransactionsScreen. */
export function useAllTransactionsScreen(navigation: NavigationProp<'AllTransactions'>) {
  const {
    categories, categoriesById, accounts, activeAccount, accountsWithBalance, tags,
    loading: appLoading, dataRefreshing, activePeriod, selectedDate, customDate, setSelectedDate,
    refresh, selectAccount,
  } = useApp();
  const { config, loading: configLoading, updateConfig } = useConfig();
  const { sortedTags } = useTagOrder(tags);
  const recurringNames = useRecurringRuleNames();
  const { isBalanceHidden, toggleReveal } = useBalanceVisibility(config.hideBalances);

  const [typeTab, setTypeTab] = useState<TransactionTypeFilter>(TYPE_FILTERS.all);
  const [categoryModalVisible, setCategoryModalVisible] = useState(false);
  const [calendarVisible, setCalendarVisible] = useState(false);

  const openCategoryModal = useCallback(() => setCategoryModalVisible(true), []);
  const closeCategoryModal = useCallback(() => setCategoryModalVisible(false), []);
  const openCalendar = useCallback(() => setCalendarVisible(true), []);
  const closeCalendar = useCallback(() => setCalendarVisible(false), []);

  const { selectedCategoryIds, categoryButtonLabel, applyCategoryFilter } = useAllTransactionsCategoryFilter({
    typeTab,
    categories,
    categoriesById,
    config,
    updateConfig,
    appLoading,
    configLoading,
    dataRefreshing,
  });

  const periodDates = useMemo(
    () => resolvePeriodRange(activePeriod, selectedDate, customDate, config.firstDayOfWeek),
    [activePeriod, selectedDate, customDate, config.firstDayOfWeek],
  );

  const select = useSelectAndSearch<number>();

  const accountsById = useMemo(() => new Map(accounts.map(account => [account.id, account])), [accounts]);

  const list = usePaginatedTransactionListScreen({
    navigation,
    select,
    query: {
      accounts,
      activeAccount,
      tags,
      tagsLoaded: !appLoading,
      sortScope: TRANSACTION_SORT_SCOPES.allTransactions,
    },
    typeTab,
    selectedCategoryIds,
    periodDates,
    categoriesById,
    accountsById,
    recurringNames,
    searchLanguage: config.language,
    enabled: !configLoading && !appLoading,
    deleteFn: (ids) => transactionRepository.deleteMany(ids),
    onAfterDelete: refresh,
    onError: () => showErrorAlert(),
  });
  const { filters } = list;

  const handleApplyCategoryFilter = useCallback((ids: number[]) => {
    applyCategoryFilter(ids);
    setCategoryModalVisible(false);
  }, [applyCategoryFilter]);

  const handleSelectAccount = useCallback((id: number) => {
    filters.selectAccount(id);
    const account = accountsWithBalance.find(a => a.id === id);
    if (account) selectAccount(account);
  }, [filters, accountsWithBalance, selectAccount]);

  const { handlePeriodChange, handleRangeChange } = usePeriodNavigation(openCalendar);

  return {
    list,
    select,
    appLoading,
    categories,
    categoriesById,
    recurringNames,
    tags: sortedTags,
    accountsWithBalance,
    activePeriod,
    selectedDate,
    customDate,
    setSelectedDate,
    typeTab,
    setTypeTab,
    selectedCategoryIds,
    categoryButtonLabel,
    categoryModalVisible,
    calendarVisible,
    isBalanceHidden,
    toggleReveal,
    openCategoryModal,
    closeCategoryModal,
    openCalendar,
    closeCalendar,
    handleApplyCategoryFilter,
    handleSelectAccount,
    handlePeriodChange,
    handleRangeChange,
  };
}
