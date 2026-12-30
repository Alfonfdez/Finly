import { useState, useMemo, useCallback } from 'react';
import { useResetOnOpen } from './useResetOnOpen';
import { t, getDisplayCategoryName } from '../i18n';
import { TRANSACTION_TYPES, TYPE_FILTERS, type TransactionTypeFilter } from '../constants/types';
import { sortCategoriesWithOthersLast, categoriesOfType } from '../utils/categoryUtils';
import { CATEGORY_SELECTION_KINDS, classifyCategorySelection } from '../utils/categoryFilterSelection';
import { matchesAllTerms } from '../utils/search';
import type { Category } from '../database/types';

export interface CategoryFilterPreset {
  key: string;
  label: string;
  ids: number[];
}

interface Options {
  visible: boolean;
  categories: Category[];
  selectedIds: number[];
  type: TransactionTypeFilter;
}

/** One-tap preset identifiers (React keys and testIDs); local to this modal. */
const PRESET_KEYS = {
  all: 'all',
  expenses: 'expenses',
  income: 'income',
} as const;

export function useCategoryFilterSelection({ visible, categories, selectedIds, type }: Options) {
  const labels = t();

  const allIdsForType = useMemo(() => {
    if (type === TRANSACTION_TYPES.expense) {
      return categoriesOfType(categories, TRANSACTION_TYPES.expense).map(cat => cat.id);
    }
    if (type === TRANSACTION_TYPES.income) {
      return categoriesOfType(categories, TRANSACTION_TYPES.income).map(cat => cat.id);
    }
    return categories.map(cat => cat.id);
  }, [categories, type]);

  const [localSelectedIds, setLocalSelectedIds] = useState<number[]>(
    () => (selectedIds.length === 0 ? allIdsForType : selectedIds),
  );
  const [searchText, setSearchText] = useState('');

  const resetOnOpen = useCallback(() => {
    setLocalSelectedIds(selectedIds.length === 0 ? allIdsForType : selectedIds);
    setSearchText('');
  }, [selectedIds, allIdsForType]);
  useResetOnOpen(visible, resetOnOpen);

  const presets = useMemo(() => {
    const expenseIds = categoriesOfType(categories, TRANSACTION_TYPES.expense).map(cat => cat.id);
    const incomeIds = categoriesOfType(categories, TRANSACTION_TYPES.income).map(cat => cat.id);
    const list: CategoryFilterPreset[] = type === TRANSACTION_TYPES.expense
      ? [{ key: PRESET_KEYS.expenses, label: labels.filter_all_expense_categories, ids: expenseIds }]
      : type === TRANSACTION_TYPES.income
        ? [{ key: PRESET_KEYS.income, label: labels.filter_all_income_categories, ids: incomeIds }]
        : [
          { key: PRESET_KEYS.all, label: labels.filter_all_categories, ids: categories.map(cat => cat.id) },
          { key: PRESET_KEYS.expenses, label: labels.filter_all_expense_categories, ids: expenseIds },
          { key: PRESET_KEYS.income, label: labels.filter_all_income_categories, ids: incomeIds },
        ];
    return list.filter(preset => preset.ids.length > 0);
  }, [categories, type, labels]);

  const isPresetActive = useCallback((ids: number[]) => {
    return ids.length === localSelectedIds.length && ids.every(id => localSelectedIds.includes(id));
  }, [localSelectedIds]);

  const handlePresetPress = useCallback((ids: number[]) => {
    setLocalSelectedIds(isPresetActive(ids) ? [] : [...ids]);
  }, [isPresetActive]);

  const handleToggleCategory = useCallback((id: number) => {
    setLocalSelectedIds(prev => {
      if (prev.includes(id)) {
        return prev.filter(i => i !== id);
      }
      return [...prev, id];
    });
  }, []);

  const displayedCategories = useMemo(() => {
    let filtered = categories;
    if (type !== TYPE_FILTERS.all) {
      filtered = categoriesOfType(categories, type);
    }
    if (searchText.trim()) {
      filtered = filtered.filter(cat => matchesAllTerms(searchText, getDisplayCategoryName(cat).toLowerCase()));
    }
    return filtered;
  }, [categories, type, searchText]);

  const sections = useMemo(() => {
    if (type !== TYPE_FILTERS.all) {
      const label = type === TRANSACTION_TYPES.expense ? labels.filter_expenses : labels.filter_income;
      return [{ label, data: sortCategoriesWithOthersLast(displayedCategories) }];
    }
    const expenses = sortCategoriesWithOthersLast(categoriesOfType(displayedCategories, TRANSACTION_TYPES.expense));
    const income = sortCategoriesWithOthersLast(categoriesOfType(displayedCategories, TRANSACTION_TYPES.income));
    const result: { label: string | null; data: Category[] }[] = [];
    if (expenses.length > 0) result.push({ label: labels.filter_expenses, data: expenses });
    if (income.length > 0) result.push({ label: labels.filter_income, data: income });
    return result;
  }, [displayedCategories, type, labels.filter_expenses, labels.filter_income]);

  const noneSelected = localSelectedIds.length === 0;

  const applyLabel = useMemo(() => {
    if (noneSelected) return labels.filter_apply(0);
    const kind = classifyCategorySelection(localSelectedIds, categories);
    if (kind === CATEGORY_SELECTION_KINDS.all) return labels.filter_apply_all_categories;
    if (kind === CATEGORY_SELECTION_KINDS.allExpenses) return labels.filter_apply_all_expense;
    if (kind === CATEGORY_SELECTION_KINDS.allIncome) return labels.filter_apply_all_income;
    return labels.filter_apply(localSelectedIds.length);
  }, [noneSelected, localSelectedIds, categories, labels]);

  return {
    localSelectedIds,
    searchText,
    setSearchText,
    presets,
    isPresetActive,
    handlePresetPress,
    handleToggleCategory,
    sections,
    noneSelected,
    applyLabel,
  };
}
