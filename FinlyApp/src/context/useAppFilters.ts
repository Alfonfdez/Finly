import { useMemo } from 'react';
import type { Category } from '../database/types';
import type { CategoryTotals } from '../database/repositories/transactionRepo';
import {
  TRANSACTION_TYPES,
  type CategoryWithTotal,
  type TransactionType,
} from '../constants/types';
import { categoriesOfType } from '../utils/categoryUtils';

interface UseAppFiltersOptions {
  /** Per-category aggregates for the active account/period/tags (SQL). */
  categoryTotals: CategoryTotals;
  activeType: TransactionType;
  categories: Category[];
}

/**
 * The Home chart data derived from the SQL category aggregates: the active
 * type's categories with their totals/percentages and the matching total.
 */
export function useAppFilters({
  categoryTotals,
  activeType,
  categories,
}: UseAppFiltersOptions): {
  activeCategories: CategoryWithTotal[];
  totalIncome: number;
  totalExpenses: number;
} {
  const { activeCategories, totalByType } = useMemo(() => {
    const totals = categoryTotals.get(activeType) ?? new Map<number, number>();
    const total = [...totals.values()].reduce((sum, value) => sum + value, 0);
    const list = categoriesOfType(categories, activeType)
      .filter(cat => (totals.get(cat.id) ?? 0) > 0)
      .map(cat => ({
        id: cat.id,
        name: cat.name,
        icon: cat.icon,
        color: cat.color,
        type: cat.type,
        total: totals.get(cat.id) ?? 0,
        percentage: total > 0 ? ((totals.get(cat.id) ?? 0) / total) * 100 : 0,
      }));
    return { activeCategories: list, totalByType: total };
  }, [categoryTotals, activeType, categories]);

  return {
    activeCategories,
    totalIncome: activeType === TRANSACTION_TYPES.income ? totalByType : 0,
    totalExpenses: activeType === TRANSACTION_TYPES.expense ? totalByType : 0,
  };
}
