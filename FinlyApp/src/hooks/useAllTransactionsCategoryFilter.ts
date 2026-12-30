import { useEffect, useMemo, useCallback } from 'react';
import { t } from '../i18n';
import type { Config } from '../context/ConfigContext';
import { TRANSACTION_TYPES, TYPE_FILTERS, type TransactionTypeFilter } from '../constants/types';
import {
  CATEGORY_SELECTION_KINDS,
  classifyCategorySelection,
  normalizeCategorySelectionForTab,
} from '../utils/categoryFilterSelection';
import { areIdListsEqual } from '../utils/arrays';
import type { Category } from '../database/types';

type CategoryIdsByTab = Record<TransactionTypeFilter, number[]>;

const CATEGORY_TABS: TransactionTypeFilter[] = [
  TYPE_FILTERS.all,
  TRANSACTION_TYPES.expense,
  TRANSACTION_TYPES.income,
];

const CATEGORY_IDS_CONFIG_KEYS = {
  [TYPE_FILTERS.all]: 'allTransactionsCategoryIds',
  [TRANSACTION_TYPES.expense]: 'allTransactionsExpenseCategoryIds',
  [TRANSACTION_TYPES.income]: 'allTransactionsIncomeCategoryIds',
} as const satisfies Record<TransactionTypeFilter, keyof Config>;

function categoryIdsPatch(tab: TransactionTypeFilter, ids: number[]): Partial<Config> {
  switch (tab) {
    case TRANSACTION_TYPES.expense:
      return { allTransactionsExpenseCategoryIds: ids };
    case TRANSACTION_TYPES.income:
      return { allTransactionsIncomeCategoryIds: ids };
    default:
      return { allTransactionsCategoryIds: ids };
  }
}

interface Options {
  typeTab: TransactionTypeFilter;
  categories: Category[];
  categoriesById: ReadonlyMap<number, Category>;
  config: Config;
  updateConfig: (partial: Partial<Config>) => unknown;
  appLoading: boolean;
  configLoading: boolean;
  dataRefreshing: boolean;
}

export function useAllTransactionsCategoryFilter({
  typeTab,
  categories,
  categoriesById,
  config,
  updateConfig,
  appLoading,
  configLoading,
  dataRefreshing,
}: Options) {
  const labels = t();

  const categoryIdsByTab = useMemo<CategoryIdsByTab>(() => ({
    [TYPE_FILTERS.all]: config[CATEGORY_IDS_CONFIG_KEYS[TYPE_FILTERS.all]],
    [TRANSACTION_TYPES.expense]: config[CATEGORY_IDS_CONFIG_KEYS[TRANSACTION_TYPES.expense]],
    [TRANSACTION_TYPES.income]: config[CATEGORY_IDS_CONFIG_KEYS[TRANSACTION_TYPES.income]],
  }), [config]);

  useEffect(() => {
    if (configLoading || appLoading || dataRefreshing || categories.length === 0) return;
    const updates: Partial<Config> = {};
    for (const tab of CATEGORY_TABS) {
      const current = categoryIdsByTab[tab];
      const valid = current.filter(id => {
        const category = categoriesById.get(id);
        return category != null && (tab === TYPE_FILTERS.all || category.type === tab);
      });
      const normalized = normalizeCategorySelectionForTab(valid, categories, tab);
      if (areIdListsEqual(normalized, current)) continue;
      Object.assign(updates, categoryIdsPatch(tab, normalized));
    }
    if (Object.keys(updates).length > 0) updateConfig(updates);
  }, [appLoading, categories, categoriesById, categoryIdsByTab, configLoading, dataRefreshing, updateConfig]);

  const selectedCategoryIds = categoryIdsByTab[typeTab];

  const categoryButtonLabel = useMemo(() => {
    // The pill names the applied filter: a full type set reads as "All expenses/income"
    // even on the All tab, instead of a plain count.
    if (selectedCategoryIds.length === 0) {
      if (typeTab === TRANSACTION_TYPES.expense) return labels.filter_all_expense_categories;
      if (typeTab === TRANSACTION_TYPES.income) return labels.filter_all_income_categories;
      return labels.filter_all_categories;
    }
    const kind = classifyCategorySelection(selectedCategoryIds, categories);
    if (kind === CATEGORY_SELECTION_KINDS.all) return labels.filter_all_categories;
    if (kind === CATEGORY_SELECTION_KINDS.allExpenses) return labels.filter_all_expense_categories;
    if (kind === CATEGORY_SELECTION_KINDS.allIncome) return labels.filter_all_income_categories;
    return labels.filter_categories_count(selectedCategoryIds.length);
  }, [selectedCategoryIds, typeTab, categories, labels]);

  const applyCategoryFilter = useCallback((ids: number[]) => {
    const normalized = normalizeCategorySelectionForTab(ids, categories, typeTab);
    updateConfig(categoryIdsPatch(typeTab, normalized));
  }, [categories, typeTab, updateConfig]);

  return { selectedCategoryIds, categoryButtonLabel, applyCategoryFilter };
}
