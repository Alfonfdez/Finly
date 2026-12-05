import { useCallback, useEffect, useRef, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { transactionRepository } from '../database';
import type { TransactionFilters } from '../database/repositories/transactionRepo';
import type { Account, Category, Transaction } from '../database/types';
import { TRANSACTION_PAGE_SIZE } from '../constants/types';
import { buildTagsByTransactionMap, type TagsByTransaction } from '../utils/transactionTags';
import { matchesTransactionSearch } from '../utils/transactionSearch';
import { netTransactionTotal } from '../utils/calculator';
import { ERROR_PREFIXES, logError } from '../utils/errors';

export interface UseTransactionPageOptions {
  /** SQL filters, including the sort; `limit`/`offset` are managed here. */
  filters: TransactionFilters;
  /** Active search term: the whole filtered set is loaded and matched client-side. */
  searchTerm?: string;
  categoriesById?: Map<number, Category>;
  accountsById?: Map<number, Account>;
  recurringNames?: Map<number, string>;
  pageSize?: number;
  /** Skip fetching until the app data (accounts, config) is ready. */
  enabled?: boolean;
  onError?: () => void;
}

interface PageLoad {
  offset: number;
  limit: number;
  mode: 'replace' | 'append';
  /** Keep the current rows on screen instead of swapping in the full-page spinner. */
  silent: boolean;
}

/**
 * Page a transaction list straight from SQL. Filters and sorting run in the
 * query, so each page is correct on its own; the balance comes from
 * `netByFilters` and never from the loaded rows. With a search term the full
 * filtered set is loaded once and matched in memory (the matcher needs
 * localized category/tag/account names that SQL does not hold).
 */
export function useTransactionPage({
  filters,
  searchTerm = '',
  categoriesById = new Map(),
  accountsById = new Map(),
  recurringNames = new Map(),
  pageSize = TRANSACTION_PAGE_SIZE,
  enabled = true,
  onError,
}: UseTransactionPageOptions) {
  const [rows, setRows] = useState<Transaction[]>([]);
  const [tagsByTransaction, setTagsByTransaction] = useState<TagsByTransaction>(new Map());
  const [balance, setBalance] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [error, setError] = useState<unknown | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const term = searchTerm.trim();
  const requestId = useRef(0);
  const rowsRef = useRef<Transaction[]>([]);
  const loadedLimit = useRef(pageSize);
  const filtersRef = useRef(filters);
  const termRef = useRef(term);
  const categoriesRef = useRef(categoriesById);
  const accountsRef = useRef(accountsById);
  const recurringRef = useRef(recurringNames);
  const onErrorRef = useRef(onError);
  rowsRef.current = rows;
  filtersRef.current = filters;
  termRef.current = term;
  categoriesRef.current = categoriesById;
  accountsRef.current = accountsById;
  recurringRef.current = recurringNames;
  onErrorRef.current = onError;

  const fetchTagLinks = useCallback(async (ids: number[]) => (
    ids.length === 0 ? [] : transactionRepository.getTagsByTransactionIds(ids)
  ), []);

  const loadPage = useCallback(async ({ offset, limit, mode, silent }: PageLoad) => {
    const token = ++requestId.current;
    if (mode === 'append') setLoadingMore(true);
    else if (!silent) setLoading(true);

    try {
      const searchFor = termRef.current;
      const current = filtersRef.current;
      if (searchFor) {
        // Searching loads every row that passes the SQL filters, then reuses the
        // client matcher so category/tag/account names keep matching.
        const all = await transactionRepository.list({ ...current, limit: undefined, offset: undefined });
        const tagLinks = await fetchTagLinks(all.map(tx => tx.id));
        if (token !== requestId.current) return;
        const tagsMap = buildTagsByTransactionMap(tagLinks);
        const categories = categoriesRef.current;
        const accounts = accountsRef.current;
        const recurring = recurringRef.current;
        const matched = all.filter(tx => matchesTransactionSearch(
          tx,
          {
            category: categories.get(tx.category_id),
            tags: tagsMap.get(tx.id),
            accountName: accounts.get(tx.account_id)?.name,
            recurringName: tx.recurring_rule_id != null ? recurring.get(tx.recurring_rule_id) : undefined,
          },
          searchFor,
        ));
        setRows(matched);
        setTagsByTransaction(tagsMap);
        setBalance(netTransactionTotal(matched));
        setHasMore(false);
        setError(null);
        return;
      }

      const [page, total] = await Promise.all([
        transactionRepository.list({ ...current, limit, offset }),
        transactionRepository.netByFilters(current),
      ]);
      const tagLinks = await fetchTagLinks(page.map(tx => tx.id));
      if (token !== requestId.current) return;
      const pageTags = buildTagsByTransactionMap(tagLinks);
      setRows(previous => (mode === 'append' ? [...previous, ...page] : page));
      setTagsByTransaction(previous => (
        mode === 'append' ? new Map([...previous, ...pageTags]) : pageTags
      ));
      setBalance(total);
      loadedLimit.current = offset + page.length;
      setHasMore(page.length === limit);
      setError(null);
    } catch (loadError) {
      if (token !== requestId.current) return;
      logError(ERROR_PREFIXES.transactionPage, loadError);
      if (mode === 'replace') setError(loadError);
      onErrorRef.current?.();
    } finally {
      if (token === requestId.current) {
        setLoading(false);
        setLoadingMore(false);
      }
    }
  }, [fetchTagLinks]);

  const loadFromStart = useCallback((limit: number, silent: boolean) => {
    void loadPage({ offset: 0, limit, mode: 'replace', silent });
  }, [loadPage]);

  const loadMore = useCallback(() => {
    if (loading || loadingMore || !hasMore || termRef.current) return;
    void loadPage({ offset: rowsRef.current.length, limit: pageSize, mode: 'append', silent: false });
  }, [loadPage, loading, loadingMore, hasMore, pageSize]);

  const refresh = useCallback(() => {
    loadedLimit.current = pageSize;
    loadFromStart(pageSize, true);
  }, [loadFromStart, pageSize]);

  const retry = useCallback(() => {
    setError(null);
    setLoading(true);
    setReloadKey(key => key + 1);
  }, []);

  // A different filter/sort/search starts again from the first page; merely
  // returning to the screen reloads the rows already displayed, so the scroll
  // position survives.
  const queryKey = JSON.stringify(filters);
  const modeKey = term ? 'search' : 'page';
  const reload = `${queryKey}|${modeKey}`;
  const lastReload = useRef(reload);
  useEffect(() => {
    if (!enabled) return;
    const changed = lastReload.current !== reload;
    if (changed) {
      lastReload.current = reload;
      loadedLimit.current = pageSize;
    }
    const silent = !changed && rowsRef.current.length > 0;
    loadFromStart(Math.max(pageSize, loadedLimit.current), silent);
  }, [enabled, reload, term, reloadKey, pageSize, loadFromStart]);

  // Refetch on focus as well (rows changed elsewhere); the effect above only
  // runs when the query changes.
  useFocusEffect(useCallback(() => {
    if (!enabled) return;
    if (rowsRef.current.length === 0) return;
    loadFromStart(Math.max(pageSize, loadedLimit.current), true);
  }, [enabled, pageSize, loadFromStart]));

  return {
    rows,
    tagsByTransaction,
    balance,
    loading,
    loadingMore,
    hasMore,
    error,
    retry,
    refresh,
    loadMore,
  };
}
