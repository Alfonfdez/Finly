import { describe, expect, it } from 'vitest';
import { renderHook } from '@testing-library/react-native';
import { useAppFilters } from '../../src/context/useAppFilters';
import { TRANSACTION_TYPES, UNTAGGED_ID, type TransactionType } from '../../src/constants/types';
import type { Category, Transaction } from '../../src/database/types';

function category(id: number, name: string, type: TransactionType): Category {
  return { id, user_id: 1, name, icon: 'cart', color: '#22D3EE', type, created_at: '2026-01-01' };
}

const categories = [
  category(1, 'Food', TRANSACTION_TYPES.expense),
  category(2, 'Travel', TRANSACTION_TYPES.expense),
  category(3, 'Salary', TRANSACTION_TYPES.income),
];

function tx(overrides: Partial<Transaction> & Pick<Transaction, 'id'>): Transaction {
  return {
    user_id: 1,
    account_id: 1,
    category_id: 1,
    type: TRANSACTION_TYPES.expense,
    amount: 10,
    description: null,
    photo: null,
    date: '2026-12-05',
    created_at: '2026-12-05',
    updated_at: null,
    ...overrides,
  } as Transaction;
}

const transactions = [
  tx({ id: 1, category_id: 1, amount: 40 }),
  tx({ id: 2, category_id: 2, amount: 60 }),
  tx({ id: 3, category_id: 3, type: TRANSACTION_TYPES.income, amount: 500 }),
];

describe('useAppFilters', () => {
  it('filters by type and computes the income/expense totals', async () => {
    const { result } = await renderHook(() => useAppFilters({
      transactions,
      tagsByTransaction: new Map(),
      activeType: TRANSACTION_TYPES.expense,
      activeTagIds: [],
      categories,
    }));

    expect(result.current.filteredTransactions.map(t => t.id)).toEqual([1, 2]);
    expect(result.current.totalExpenses).toBe(100);
    expect(result.current.totalIncome).toBe(0);
  });

  it('filters by selected tags, including the untagged pseudo-tag', async () => {
    const tagsByTransaction = new Map([[1, [10]], [2, []], [3, [10]]]);

    const tagged = await renderHook(() => useAppFilters({
      transactions: transactions.filter(t => t.type === TRANSACTION_TYPES.expense),
      tagsByTransaction,
      activeType: TRANSACTION_TYPES.expense,
      activeTagIds: [10],
      categories,
    }));
    expect(tagged.result.current.filteredTransactions.map(t => t.id)).toEqual([1]);

    const untagged = await renderHook(() => useAppFilters({
      transactions: transactions.filter(t => t.type === TRANSACTION_TYPES.expense),
      tagsByTransaction,
      activeType: TRANSACTION_TYPES.expense,
      activeTagIds: [UNTAGGED_ID],
      categories,
    }));
    expect(untagged.result.current.filteredTransactions.map(t => t.id)).toEqual([2]);
  });

  it('computes the category breakdown with percentages', async () => {
    const { result } = await renderHook(() => useAppFilters({
      transactions,
      tagsByTransaction: new Map(),
      activeType: TRANSACTION_TYPES.expense,
      activeTagIds: [],
      categories,
    }));

    expect(result.current.activeCategories).toEqual([
      expect.objectContaining({ id: 1, total: 40, percentage: 40 }),
      expect.objectContaining({ id: 2, total: 60, percentage: 60 }),
    ]);
    // Income categories never appear on the expense tab.
    expect(result.current.activeCategories.some(c => c.id === 3)).toBe(false);
  });
});
