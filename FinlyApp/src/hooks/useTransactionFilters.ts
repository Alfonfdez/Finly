import { useState, useMemo, useEffect } from 'react';
import type { Transaction, Account, Category, Tag } from '../database/types';
import { SORT_BY, SORT_DIRECTIONS, TYPE_FILTERS, RECURRING_VIEWS, DEBOUNCE_MS, type TransactionTypeFilter, type TransactionSortScope } from '../constants/types';
import { useTransactionQueryState } from './useTransactionQueryState';
import { useDebouncedValue } from './useDebouncedValue';
import { transactionRepository } from '../database';
import { formatDateForDB } from '../utils/formatters';
import { dbDayEnd, dbDayStart } from '../utils/dbDates';
import { buildTagsByTransactionMap, type TagsByTransaction } from '../utils/transactionTags';
import { matchesTransactionSearch } from '../utils/transactionSearch';
import { matchesTagFilter } from '../utils/tagFilter';
import { buildTransactionSections } from '../utils/transactionSections';

export interface UseTransactionFiltersOptions {
  transactions: Transaction[];
  accounts: Account[];
  activeAccount: Account | null;
  categoriesById?: Map<number, Category>;
  recurringNames?: Map<number, string>;
  tags?: Tag[];
  tagsLoaded?: boolean;
  searchTerm?: string;
  /** Delay applied to typing; clearing is immediate. */
  searchDebounceMs?: number;
  /** UI language: the displayed account/category names depend on it. */
  searchLanguage?: string;
  initialTagIds?: number[];
  typeTab?: TransactionTypeFilter;
  selectedCategoryIds?: number[];
  periodDates?: { start: Date; end: Date } | null;
  onError?: () => void;
  /** Which transaction list owns the persisted sort preference. */
  sortScope: TransactionSortScope;
}

/**
 * Client-side filtering for the transaction list that already holds its rows
 * (`Transactions`, the category/period drill-down). The query state lives in
 * `useTransactionQueryState`, so a paginated screen can reuse it without this
 * second half.
 */

// Stable defaults: the hook compares these maps to decide whether the filtered
// set must be recomputed, so a fresh `new Map()` on every render would loop.
const EMPTY_CATEGORIES: Map<number, Category> = new Map();
const EMPTY_RECURRING_NAMES: Map<number, string> = new Map();

export function useTransactionFilters({
  transactions,
  accounts,
  activeAccount,
  categoriesById = EMPTY_CATEGORIES,
  recurringNames = EMPTY_RECURRING_NAMES,
  tags,
  tagsLoaded = true,
  searchTerm = '',
  searchDebounceMs = DEBOUNCE_MS,
  searchLanguage = '',
  initialTagIds = [],
  typeTab,
  selectedCategoryIds = [],
  periodDates,
  onError,
  sortScope,
}: UseTransactionFiltersOptions) {
  const query = useTransactionQueryState({
    accounts,
    activeAccount,
    tags,
    tagsLoaded,
    initialTagIds,
    sortScope,
  });
  const { selectedAccountId, isTotal, sortBy, sortDirection, recurringView, localTagIds } = query;
  const [tagsByTransaction, setTagsByTransaction] = useState<TagsByTransaction>(new Map());
  const accountsById = useMemo(() => new Map(accounts.map(acc => [acc.id, acc])), [accounts]);
  const tagIdsByTransaction = useMemo(() => {
    const map = new Map<number, number[]>();
    for (const [transactionId, tags] of tagsByTransaction) {
      map.set(transactionId, tags.map(tag => tag.tag_id));
    }
    return map;
  }, [tagsByTransaction]);
  const selectedCategoryIdSet = useMemo(() => new Set(selectedCategoryIds), [selectedCategoryIds]);
  const trimmedSearch = searchTerm.trim();
  const debouncedSearch = useDebouncedValue(trimmedSearch, searchDebounceMs, value => value === '');

  useEffect(() => {
    if (transactions.length === 0) {
      setTagsByTransaction(new Map());
      return;
    }
    let active = true;
    (async () => {
      const txIds = transactions.map(t => t.id);
      const tagLinks = await transactionRepository.getTagsByTransactionIds(txIds);
      if (!active) return;
      setTagsByTransaction(buildTagsByTransactionMap(tagLinks));
    })().catch(onError ?? (() => {}));
    return () => { active = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- onError is stable
  }, [transactions]);

  const filtered = useMemo(() => {
    let list = isTotal
      ? [...transactions]
      : transactions.filter(t => t.account_id === selectedAccountId);

    if (typeTab && typeTab !== TYPE_FILTERS.all) {
      list = list.filter(t => t.type === typeTab);
    }

    if (selectedCategoryIdSet.size > 0) {
      list = list.filter(t => selectedCategoryIdSet.has(t.category_id));
    }

    if (recurringView === RECURRING_VIEWS.recurring) {
      list = list.filter(t => t.recurring_rule_id != null);
    } else if (recurringView === RECURRING_VIEWS.oneTime) {
      list = list.filter(t => t.recurring_rule_id == null);
    }

    if (periodDates) {
      const startStr = dbDayStart(formatDateForDB(periodDates.start));
      const endStr = dbDayEnd(formatDateForDB(periodDates.end));
      list = list.filter(t => t.date >= startStr && t.date <= endStr);
    }

    if (localTagIds.length > 0) {
      list = list.filter(tx => matchesTagFilter(localTagIds, tagIdsByTransaction.get(tx.id) ?? []));
    }

    if (debouncedSearch) {
      list = list.filter(tx =>
        matchesTransactionSearch(
          tx,
          {
            category: categoriesById.get(tx.category_id),
            tags: tagsByTransaction.get(tx.id),
            account: accountsById.get(tx.account_id),
            recurringName: tx.recurring_rule_id != null ? recurringNames.get(tx.recurring_rule_id) : undefined,
          },
          debouncedSearch,
        ),
      );
    }

    const sorted = [...list].sort((a, b) => {
      // Fixed `YYYY-MM-DD HH:MM:SS` strings: lexicographic order is chronological.
      const diff = sortBy === SORT_BY.date ? a.date.localeCompare(b.date) : a.amount - b.amount;
      if (diff !== 0) return sortDirection === SORT_DIRECTIONS.desc ? -diff : diff;
      // Same tie-break as the SQL lists (`direction(id)`), so equal rows never
      // reorder differently between the drill-down and All transactions.
      const idDiff = a.id - b.id;
      return sortDirection === SORT_DIRECTIONS.desc ? -idDiff : idDiff;
    });
    return sorted;
    // `searchLanguage` is not read here (the i18n helpers resolve the display
    // names), but a language change must re-run the match against them.
    // eslint-disable-next-line react-hooks/exhaustive-deps -- re-filter on language change
  }, [transactions, selectedAccountId, isTotal, typeTab, selectedCategoryIdSet, periodDates, recurringView, sortBy, sortDirection, localTagIds, tagIdsByTransaction, tagsByTransaction, debouncedSearch, searchLanguage, categoriesById, accountsById, recurringNames]);

  const sections = useMemo(() => buildTransactionSections(filtered), [filtered]);

  return {
    ...query,
    tagsByTransaction,
    filtered,
    sections,
  };
}
