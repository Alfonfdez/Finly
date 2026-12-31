import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { transactionRepository } from '../database';
import type { TransactionFilters } from '../database/repositories/transactionRepo';
import type { Account, Category, Transaction } from '../database/types';
import { DEBOUNCE_MS, TRANSACTION_PAGE_SIZE } from '../constants/types';
import { buildTagsByTransactionMap, type TagsByTransaction } from '../utils/transactionTags';
import { matchesTransactionSearch } from '../utils/transactionSearch';
import { netTransactionTotal } from '../utils/calculator';
import { ERROR_PREFIXES, logError } from '../utils/errors';
import { useDebouncedValue } from './useDebouncedValue';

// Stable defaults: the hook compares these maps to know when a search must be
// re-run, so a fresh `new Map()` on every render would loop.
const EMPTY_CATEGORIES: Map<number, Category> = new Map();
const EMPTY_ACCOUNTS: Map<number, Account> = new Map();
const EMPTY_RECURRING_NAMES: Map<number, string> = new Map();

export interface UseTransactionPageOptions {
  /** SQL filters, including the sort; `limit`/`offset` are managed here. */
  filters: TransactionFilters;
  /** Active search term: the whole filtered set is loaded and matched client-side. */
  searchTerm?: string;
  categoriesById?: Map<number, Category>;
  accountsById?: Map<number, Account>;
  recurringNames?: Map<number, string>;
  /** UI language: the displayed account/category names depend on it. */
  searchLanguage?: string;
  pageSize?: number;
  /** Delay applied to typing; clearing is immediate. */
  searchDebounceMs?: number;
  /** Skip fetching until the app data (accounts, config) is ready. */
  enabled?: boolean;
  onError?: () => void;
}

const PAGE_LOAD_MODES = {
  replace: 'replace',
  append: 'append',
} as const;

type PageLoadMode = (typeof PAGE_LOAD_MODES)[keyof typeof PAGE_LOAD_MODES];

interface PageLoad {
  offset: number;
  limit: number;
  mode: PageLoadMode;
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
  categoriesById = EMPTY_CATEGORIES,
  accountsById = EMPTY_ACCOUNTS,
  recurringNames = EMPTY_RECURRING_NAMES,
  searchLanguage = '',
  pageSize = TRANSACTION_PAGE_SIZE,
  searchDebounceMs = DEBOUNCE_MS,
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

  const rawTerm = searchTerm.trim();
  const term = useDebouncedValue(rawTerm, searchDebounceMs, value => value === '');
  const requestId = useRef(0);
  const rowsRef = useRef<Transaction[]>([]);
  const loadedLimit = useRef(pageSize);
  const filtersRef = useRef(filters);
  const rawTermRef = useRef(rawTerm);
  const termRef = useRef(term);
  const categoriesRef = useRef(categoriesById);
  const accountsRef = useRef(accountsById);
  const recurringRef = useRef(recurringNames);
  const onErrorRef = useRef(onError);
  const loadingMoreRef = useRef(false);
  const replacingRef = useRef(false);
  const skipFirstFocus = useRef(true);
  rowsRef.current = rows;
  filtersRef.current = filters;
  rawTermRef.current = rawTerm;
  termRef.current = term;
  categoriesRef.current = categoriesById;
  accountsRef.current = accountsById;
  recurringRef.current = recurringNames;
  onErrorRef.current = onError;

  // The matcher resolves category/account/rule names at match time. A late map
  // load, a rename or a language change must re-run an active search, not leave
  // the old matches.
  const searchContextKey = useMemo(() => {
    if (!term) return '';
    return JSON.stringify([
      searchLanguage,
      [...categoriesById.values()].map(category => category.name),
      [...accountsById.values()].map(account => account.name),
      [...recurringNames.entries()],
    ]);
  }, [term, searchLanguage, categoriesById, accountsById, recurringNames]);

  const fetchTagLinks = useCallback(async (ids: number[]) => (
    ids.length === 0 ? [] : transactionRepository.getTagsByTransactionIds(ids)
  ), []);

  const loadPage = useCallback(async ({ offset, limit, mode, silent }: PageLoad) => {
    const token = ++requestId.current;
    if (mode === PAGE_LOAD_MODES.replace) replacingRef.current = true;
    if (mode === PAGE_LOAD_MODES.append) {
      loadingMoreRef.current = true;
      setLoadingMore(true);
    } else if (!silent) {
      setLoading(true);
    }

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
            account: accounts.get(tx.account_id),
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

      // Ask for one extra row to know whether another page exists without a
      // second query (a full page is not proof: the total can be an exact multiple).
      const lookAhead = limit + 1;
      let raw: Transaction[];
      let total: number | null = null;
      if (mode === PAGE_LOAD_MODES.append) {
        // The balance is the whole filtered set; it cannot change while paging it.
        raw = await transactionRepository.list({ ...current, limit: lookAhead, offset });
      } else {
        const result = await Promise.all([
          transactionRepository.list({ ...current, limit: lookAhead, offset }),
          transactionRepository.netByFilters(current),
        ]);
        raw = result[0];
        total = result[1];
      }
      const page = raw.slice(0, limit);
      const tagLinks = await fetchTagLinks(page.map(tx => tx.id));
      if (token !== requestId.current) return;
      const pageTags = buildTagsByTransactionMap(tagLinks);
      const previousRows = mode === PAGE_LOAD_MODES.append ? rowsRef.current : [];
      const seen = new Set(previousRows.map(row => row.id));
      const nextRows = mode === PAGE_LOAD_MODES.append
        ? [...previousRows, ...page.filter(row => !seen.has(row.id))]
        : page;
      setRows(nextRows);
      setTagsByTransaction(previous => (
        mode === PAGE_LOAD_MODES.append ? new Map([...previous, ...pageTags]) : pageTags
      ));
      if (total !== null) setBalance(total);
      loadedLimit.current = nextRows.length;
      setHasMore(raw.length > limit);
      setError(null);
    } catch (loadError) {
      if (token !== requestId.current) return;
      logError(ERROR_PREFIXES.transactionPage, loadError);
      // A silent refresh must keep the rows already on screen; only a page-0 or
      // filter load owns the fatal error state.
      if (mode === PAGE_LOAD_MODES.replace && !silent) setError(loadError);
      else onErrorRef.current?.();
    } finally {
      if (mode === PAGE_LOAD_MODES.append) loadingMoreRef.current = false;
      if (mode === PAGE_LOAD_MODES.replace && token === requestId.current) replacingRef.current = false;
      if (token === requestId.current) {
        setLoading(false);
        setLoadingMore(false);
      }
    }
  }, [fetchTagLinks]);

  const loadFromStart = useCallback((limit: number, silent: boolean) => {
    void loadPage({ offset: 0, limit, mode: PAGE_LOAD_MODES.replace, silent });
  }, [loadPage]);

  const loadMore = useCallback(() => {
    if (loading || loadingMoreRef.current || replacingRef.current || !hasMore || rawTermRef.current) return;
    void loadPage({ offset: rowsRef.current.length, limit: pageSize, mode: PAGE_LOAD_MODES.append, silent: false });
  }, [loadPage, loading, hasMore, pageSize]);

  const refresh = useCallback(() => {
    // Reload the rows already displayed (e.g. after a delete) instead of
    // collapsing back to the first page.
    loadFromStart(Math.max(pageSize, loadedLimit.current), true);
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
  const reload = `${queryKey}|${modeKey}|${searchContextKey}`;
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

  // Refetch on focus as well (rows changed elsewhere, including an empty list
  // that just gained its first row); the effect above only runs when the query
  // changes. The mount focus is skipped because that effect already loads.
  useFocusEffect(useCallback(() => {
    if (!enabled) return;
    if (skipFirstFocus.current) {
      skipFirstFocus.current = false;
      return;
    }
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
