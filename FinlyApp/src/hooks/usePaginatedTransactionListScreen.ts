import { useCallback, useMemo } from 'react';
import type { NavigationProp, TransactionTypeFilter } from '../constants/types';
import { RECURRING_VIEWS, ROUTES, TRANSACTION_PAGE_SIZE, TYPE_FILTERS } from '../constants/types';
import type { Account, Category, Transaction } from '../database/types';
import type { TransactionFilters } from '../database/repositories/transactionRepo';
import { formatDateForDB } from '../utils/dbDates';
import { buildTransactionSections } from '../utils/transactionSections';
import { ERROR_PREFIXES } from '../utils/errors';
import { useBulkDelete } from './useBulkDelete';
import { useTransactionPage } from './useTransactionPage';
import { useTransactionQueryState, type UseTransactionQueryStateOptions } from './useTransactionQueryState';
import type { SelectAndSearchController } from './useSelectAndSearch';

interface UsePaginatedTransactionListScreenOptions {
  navigation: NavigationProp<'AllTransactions'>;
  select: SelectAndSearchController<number>;
  query: UseTransactionQueryStateOptions;
  typeTab: TransactionTypeFilter;
  selectedCategoryIds: number[];
  periodDates: { start: Date; end: Date } | null;
  categoriesById: Map<number, Category>;
  accountsById: Map<number, Account>;
  recurringNames: Map<number, string>;
  /** UI language: the displayed account/category names depend on it. */
  searchLanguage?: string;
  enabled: boolean;
  deleteFn: (ids: number[]) => Promise<unknown>;
  onAfterDelete?: () => void | Promise<void>;
  onError?: () => void;
}

/**
 * The paginated counterpart of `useTransactionListScreen`: same controller shape
 * for `TransactionListBody`, but the rows come from `useTransactionPage` (one
 * SQL page at a time) instead of a full history filtered in memory.
 */
export function usePaginatedTransactionListScreen({
  navigation,
  select,
  query: queryOptions,
  typeTab,
  selectedCategoryIds,
  periodDates,
  categoriesById,
  accountsById,
  recurringNames,
  searchLanguage,
  enabled,
  deleteFn,
  onAfterDelete,
  onError,
}: UsePaginatedTransactionListScreenOptions) {
  const query = useTransactionQueryState(queryOptions);
  const { selectedAccountId, isTotal, localTagIds, recurringView, sortBy, sortDirection } = query;
  const { searchText, selectMode, selectedIds, toggleItem, exitSelectMode } = select;

  const sqlFilters = useMemo<TransactionFilters>(() => ({
    account_id: isTotal ? undefined : selectedAccountId,
    category_ids: selectedCategoryIds.length > 0 ? selectedCategoryIds : undefined,
    type: typeTab === TYPE_FILTERS.all ? undefined : typeTab,
    start_date: periodDates ? formatDateForDB(periodDates.start) : undefined,
    end_date: periodDates ? formatDateForDB(periodDates.end) : undefined,
    tagIds: localTagIds.length > 0 ? localTagIds : undefined,
    recurring_view: recurringView === RECURRING_VIEWS.all ? undefined : recurringView,
    sortBy,
    sortDirection,
  }), [isTotal, selectedAccountId, selectedCategoryIds, typeTab, periodDates, localTagIds, recurringView, sortBy, sortDirection]);

  const page = useTransactionPage({
    filters: sqlFilters,
    searchTerm: searchText,
    categoriesById,
    accountsById,
    recurringNames,
    searchLanguage,
    pageSize: TRANSACTION_PAGE_SIZE,
    // No account chosen yet (accounts still loading): don't query unfiltered.
    enabled: enabled && selectedAccountId !== undefined,
    onError,
  });
  const { rows, tagsByTransaction, refresh } = page;

  const sections = useMemo(() => buildTransactionSections(rows), [rows]);

  const filters = useMemo(() => ({
    ...query,
    tagsByTransaction,
    filtered: rows,
    sections,
  }), [query, tagsByTransaction, rows, sections]);

  const visibleIds = useMemo(() => rows.map(transaction => transaction.id), [rows]);

  const afterDelete = useCallback(async () => {
    refresh();
    await onAfterDelete?.();
  }, [refresh, onAfterDelete]);

  const {
    deleteModalVisible, busy, openDeleteModal, closeDeleteModal, confirmBulkDelete,
  } = useBulkDelete({
    selectedIds,
    visibleIds,
    exitSelectMode,
    deleteFn,
    afterDelete,
    errorPrefix: ERROR_PREFIXES.transactionsDelete,
  });

  const handleTransactionPress = useCallback((id: number) => {
    if (selectMode) { toggleItem(id); return; }
    navigation.navigate(ROUTES.transactionDetails, { transactionId: id });
  }, [navigation, selectMode, toggleItem]);

  const keyExtractor = useCallback((item: Transaction) => item.id.toString(), []);

  return {
    filters,
    visibleIds,
    balance: page.balance,
    loading: page.loading,
    error: page.error,
    retry: page.retry,
    pagination: {
      hasMore: page.hasMore,
      loadingMore: page.loadingMore,
      onEndReached: page.loadMore,
    },
    deleteModalVisible,
    busy,
    openDeleteModal,
    closeDeleteModal,
    confirmBulkDelete,
    handleTransactionPress,
    keyExtractor,
  };
}
