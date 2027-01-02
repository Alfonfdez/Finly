import { useCallback, useMemo } from 'react';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import { useApp } from '../context/AppContext';
import { useConfig } from '../context/ConfigContext';
import { useBalanceVisibility } from './useBalanceVisibility';
import { useFocusLoad } from './useFocusLoad';
import { useRecurringRuleNames } from './useRecurringRuleNames';
import { useSelectAndSearch } from './useSelectAndSearch';
import { useTagOrder } from './useTagOrder';
import { useTransactionListScreen } from './useTransactionListScreen';
import { transactionRepository } from '../database';
import type { Transaction } from '../database/types';
import {
  TRANSACTION_SORT_SCOPES,
  type NavigationProp,
  type RootStackParamList,
} from '../constants/types';
import { netTransactionTotal } from '../utils/calculator';
import { showErrorAlert } from '../utils/errors';
import { formatTransactionPeriodLabel } from '../utils/transactionPeriodLabel';

type TransactionsRouteProp = RouteProp<RootStackParamList, 'Transactions'>;

/** Query, selection and derived header data for TransactionsScreen. */
export function useTransactionsScreen() {
  const navigation = useNavigation<NavigationProp<'Transactions'>>();
  const route = useRoute<TransactionsRouteProp>();
  const { categories, categoriesById, accounts, activeAccount, accountsWithBalance, tags, loading: appLoading, refresh } = useApp();
  const { config } = useConfig();
  const { sortedTags } = useTagOrder(tags);
  const recurringNames = useRecurringRuleNames();

  const categoryId = route.params?.categoryId;
  const startDate = route.params?.startDate;
  const endDate = route.params?.endDate;
  const tagIds = route.params?.tagIds;

  const loadTransactions = useCallback(async () => {
    const query: { category_id?: number; start_date?: string; end_date?: string } = {};
    if (categoryId) query.category_id = categoryId;
    if (startDate) query.start_date = startDate;
    if (endDate) query.end_date = endDate;
    return await transactionRepository.list(query);
  }, [categoryId, startDate, endDate]);

  const {
    data: allTransactions, setData, loading, error, retry,
  } = useFocusLoad(loadTransactions, [] as Transaction[]);

  const select = useSelectAndSearch<number>();
  const {
    searchText,
    selectMode,
    selectedIds,
    toggleItem,
    exitSelectMode,
  } = select;

  const list = useTransactionListScreen({
    navigation,
    selectMode,
    toggleItem,
    selectedIds,
    exitSelectMode,
    searchText,
    loadTransactions,
    setTransactions: setData,
    filters: {
      transactions: allTransactions,
      accounts,
      activeAccount,
      categoriesById,
      recurringNames,
      tags,
      tagsLoaded: !appLoading,
      searchLanguage: config.language,
      initialTagIds: tagIds ?? [],
      onError: () => showErrorAlert(),
      sortScope: TRANSACTION_SORT_SCOPES.transactions,
    },
    deleteFn: (ids) => transactionRepository.deleteMany(ids),
    onAfterDelete: refresh,
  });
  const { filters } = list;

  const category = categories.find(ct => ct.id === categoryId);

  const categoryTotal = useMemo(() => netTransactionTotal(filters.filtered), [filters.filtered]);

  const periodLabel = useMemo(
    () => formatTransactionPeriodLabel({
      period: route.params?.period,
      startDate,
      endDate,
      language: config.language,
    }),
    [route.params?.period, startDate, endDate, config.language],
  );

  const { isBalanceHidden, toggleReveal } = useBalanceVisibility(config.hideBalances);

  return {
    navigation,
    routeType: route.params?.type,
    categoriesById,
    recurringNames,
    tags: sortedTags,
    accountsWithBalance,
    appLoading,
    loading,
    error,
    retry,
    select,
    list,
    filters,
    category,
    categoryTotal,
    periodLabel,
    isBalanceHidden,
    toggleReveal,
  };
}
