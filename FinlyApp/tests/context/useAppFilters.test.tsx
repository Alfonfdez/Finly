import { describe, expect, it } from 'vitest';
import { renderHook } from '@testing-library/react-native';
import { useAppFilters } from '../../src/context/useAppFilters';
import { TRANSACTION_TYPES, type TransactionType } from '../../src/constants/types';
import type { Category } from '../../src/database/types';
import type { CategoryTotals } from '../../src/database/repositories/transactionRepo';

function category(id: number, name: string, type: TransactionType): Category {
  return { id, user_id: 1, name, icon: 'cart', color: '#22D3EE', type, created_at: '2026-01-01' };
}

const categories = [
  category(1, 'Food', TRANSACTION_TYPES.expense),
  category(2, 'Travel', TRANSACTION_TYPES.expense),
  category(3, 'Salary', TRANSACTION_TYPES.income),
];

const totals: CategoryTotals = new Map([
  [TRANSACTION_TYPES.expense, new Map([[1, 40], [2, 60]])],
  [TRANSACTION_TYPES.income, new Map([[3, 500]])],
]);

describe('useAppFilters', () => {
  it('computes the active type totals from the aggregate', async () => {
    const { result } = await renderHook(() => useAppFilters({
      categoryTotals: totals,
      activeType: TRANSACTION_TYPES.expense,
      categories,
    }));

    expect(result.current.totalExpenses).toBe(100);
    expect(result.current.totalIncome).toBe(0);
    expect(result.current.activeCategories.map(c => c.id)).toEqual([1, 2]);
  });

  it('switches to the income totals and categories', async () => {
    const { result } = await renderHook(() => useAppFilters({
      categoryTotals: totals,
      activeType: TRANSACTION_TYPES.income,
      categories,
    }));

    expect(result.current.totalIncome).toBe(500);
    expect(result.current.totalExpenses).toBe(0);
    expect(result.current.activeCategories.map(c => c.id)).toEqual([3]);
  });

  it('computes the category breakdown with percentages', async () => {
    const { result } = await renderHook(() => useAppFilters({
      categoryTotals: totals,
      activeType: TRANSACTION_TYPES.expense,
      categories,
    }));

    expect(result.current.activeCategories).toEqual([
      expect.objectContaining({ id: 1, total: 40, percentage: 40 }),
      expect.objectContaining({ id: 2, total: 60, percentage: 60 }),
    ]);
    // Income categories never appear on the expense tab.
    expect(result.current.activeCategories.some(c => c.id === 3)).toBe(false);
  });

  it('drops categories with no total and tolerates a missing type map', async () => {
    const partial: CategoryTotals = new Map([[TRANSACTION_TYPES.expense, new Map([[1, 25]])]]);
    const { result } = await renderHook(() => useAppFilters({
      categoryTotals: partial,
      activeType: TRANSACTION_TYPES.expense,
      categories,
    }));

    expect(result.current.activeCategories.map(c => c.id)).toEqual([1]);
    expect(result.current.activeCategories[0].percentage).toBe(100);
  });
});
