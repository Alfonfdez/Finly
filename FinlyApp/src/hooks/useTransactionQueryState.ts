import { useState, useMemo, useCallback, useEffect } from 'react';
import type { Account, Tag } from '../database/types';
import {
  SORT_DIRECTIONS,
  TRANSACTION_SORT_SCOPES,
  UNTAGGED_ID,
  type SortBy,
  type RecurringView,
  type TransactionSortScope,
} from '../constants/types';
import { useConfig } from '../context/ConfigContext';
import { useSortPreference } from './useSortPreference';
import type { SortPreference } from '../utils/sortPreference';
import { isTotalAccount } from '../database/helpers';
import { toggleTagInArray } from '../utils/tagFilter';

const defaultTransactionSortDirection = () => SORT_DIRECTIONS.desc;

export interface UseTransactionQueryStateOptions {
  accounts: Account[];
  activeAccount: Account | null;
  tags?: Tag[];
  tagsLoaded?: boolean;
  initialTagIds?: number[];
  /** Which transaction list owns the persisted sort preference. */
  sortScope: TransactionSortScope;
}

/**
 * The query half of a transaction list: account, sort, recurring view and tag
 * selection plus their handlers/effects, with no access to the rows themselves.
 * Both the client-filtered screens and the paginated one can share it, so a
 * screen that pages in SQL never has to load the whole history to know its
 * filters.
 */
export function useTransactionQueryState({
  accounts,
  activeAccount,
  tags,
  tagsLoaded = true,
  initialTagIds = [],
  sortScope,
}: UseTransactionQueryStateOptions) {
  const { config, updateConfig } = useConfig();
  const [selectedAccountId, setSelectedAccountId] = useState(
    () => activeAccount?.id ?? accounts.find(a => !isTotalAccount(a))?.id,
  );

  const activeAccountId = activeAccount?.id;
  useEffect(() => {
    if (activeAccountId !== undefined) {
      setSelectedAccountId(activeAccountId);
    }
  }, [activeAccountId]);

  // A deleted account must not leave an invisible account filter behind: no
  // transaction can match a missing id, so the list would silently go empty.
  // Wait for the account list to load, then fall back to the active account, the
  // first regular one or Total.
  useEffect(() => {
    if (accounts.length === 0) return;
    setSelectedAccountId((previous) => {
      if (previous !== undefined && accounts.some(account => account.id === previous)) return previous;
      const fallback = accounts.find(account => account.id === activeAccountId)
        ?? accounts.find(account => !isTotalAccount(account))
        ?? accounts[0];
      return fallback?.id;
    });
  }, [accounts, activeAccountId]);
  const [accountModalVisible, setAccountModalVisible] = useState(false);
  const usesOwnPreferences = sortScope === TRANSACTION_SORT_SCOPES.transactions;
  const sortBy = usesOwnPreferences ? config.transactionsSortBy : config.allTransactionsSortBy;
  const sortDirection = usesOwnPreferences ? config.transactionsSortDirection : config.allTransactionsSortDirection;
  const recurringView = usesOwnPreferences ? config.transactionsRecurringView : config.allTransactionsRecurringView;
  const setRecurringView = useCallback((value: RecurringView) => {
    updateConfig(usesOwnPreferences
      ? { transactionsRecurringView: value }
      : { allTransactionsRecurringView: value });
  }, [usesOwnPreferences, updateConfig]);
  const [localTagIds, setLocalTagIds] = useState<number[]>(initialTagIds);

  // Re-navigating with a new tag selection (e.g. from the Home tag chips) must replace
  // the previous one: the params only seed the state, so keep them in sync by value.
  const initialTagKey = initialTagIds.join(',');
  useEffect(() => {
    setLocalTagIds(initialTagKey === '' ? [] : initialTagKey.split(',').map(Number));
  }, [initialTagKey]);

  // A deleted tag must not leave an invisible filter behind.
  useEffect(() => {
    if (!tags || !tagsLoaded) return;
    const validIds = new Set(tags.map(tag => tag.id));
    setLocalTagIds(prev => {
      const next = prev.filter(id => id === UNTAGGED_ID || validIds.has(id));
      return next.length === prev.length ? prev : next;
    });
  }, [tags, tagsLoaded]);

  const isTotal = useMemo(
    () => {
      const account = accounts.find(a => a.id === selectedAccountId);
      return account ? isTotalAccount(account) : false;
    },
    [accounts, selectedAccountId],
  );

  const handleToggleTag = useCallback((id: number) => {
    setLocalTagIds(prev => toggleTagInArray(prev, id));
  }, []);

  const handleClearTagFilter = useCallback(() => {
    setLocalTagIds([]);
  }, []);

  const handleSortChange = useCallback((next: SortPreference<SortBy>) => {
    if (usesOwnPreferences) {
      updateConfig({
        transactionsSortBy: next.by,
        transactionsSortDirection: next.direction,
      });
    } else {
      updateConfig({
        allTransactionsSortBy: next.by,
        allTransactionsSortDirection: next.direction,
      });
    }
  }, [usesOwnPreferences, updateConfig]);

  const { handleToggleSort, handleToggleDirection } = useSortPreference({
    sortBy,
    sortDirection,
    defaultDirection: defaultTransactionSortDirection,
    onChange: handleSortChange,
  });

  const openAccountModal = useCallback(() => setAccountModalVisible(true), []);
  const closeAccountModal = useCallback(() => setAccountModalVisible(false), []);
  const selectAccount = useCallback((id: number) => {
    setSelectedAccountId(id);
    setAccountModalVisible(false);
  }, []);

  return {
    selectedAccountId,
    isTotal,
    accountModalVisible,
    openAccountModal,
    closeAccountModal,
    selectAccount,
    sortBy,
    sortDirection,
    handleToggleSort,
    handleToggleDirection,
    recurringView,
    setRecurringView,
    localTagIds,
    handleToggleTag,
    handleClearTagFilter,
  };
}
