import { useMemo } from 'react';
import type { Category, Transaction } from '../database/types';
import {
  TRANSACTION_TYPES,
  type CategoryWithTotal,
  type TransactionType,
} from '../constants/types';
import { matchesTagFilter } from '../utils/tagFilter';
import { categoriesOfType } from '../utils/categoryUtils';

interface UseAppFiltersOptions {
  transactions: Transaction[];
  tagsByTransaction: Map<number, number[]>;
  activeType: TransactionType;
  activeTagIds: number[];
  categories: Category[];
}

/**
 * The Home filters derived from the loaded transactions: the active type tab,
 * the tag chips and the per-category breakdown shown by the chart.
 */
export function useAppFilters({
  transactions,
  tagsByTransaction,
  activeType,
  activeTagIds,
  categories,
}: UseAppFiltersOptions): {
  filteredTransactions: Transaction[];
  totalIncome: number;
  totalExpenses: number;
  activeCategories: CategoryWithTotal[];
} {
  const filteredTransactions = useMemo(() => {
    let result = transactions.filter(t => {
      if (activeType && t.type !== activeType) return false;
      return true;
    });
    if (activeTagIds.length > 0) {
      result = result.filter(t => matchesTagFilter(activeTagIds, tagsByTransaction.get(t.id) ?? []));
    }
    return result;
  }, [transactions, activeType, activeTagIds, tagsByTransaction]);

  const totalIncome = useMemo(
    () => filteredTransactions
      .filter(t => t.type === TRANSACTION_TYPES.income)
      .reduce((sum, t) => sum + t.amount, 0),
    [filteredTransactions],
  );

  const totalExpenses = useMemo(
    () => filteredTransactions
      .filter(t => t.type === TRANSACTION_TYPES.expense)
      .reduce((sum, t) => sum + t.amount, 0),
    [filteredTransactions],
  );

  const activeCategories = useMemo(() => {
    const categoriesByType = categoriesOfType(categories, activeType);
    const totalByType = filteredTransactions.reduce((sum, t) => sum + t.amount, 0);
    const categoryTotals: Record<number, number> = {};
    for (const t of filteredTransactions) {
      categoryTotals[t.category_id] = (categoryTotals[t.category_id] ?? 0) + t.amount;
    }
    return categoriesByType
      .filter(cat => categoryTotals[cat.id] > 0)
      .map(cat => ({
        id: cat.id,
        name: cat.name,
        icon: cat.icon,
        color: cat.color,
        type: cat.type,
        total: categoryTotals[cat.id],
        percentage: totalByType > 0 ? (categoryTotals[cat.id] / totalByType) * 100 : 0,
      }));
  }, [categories, activeType, filteredTransactions]);

  return { filteredTransactions, totalIncome, totalExpenses, activeCategories };
}
