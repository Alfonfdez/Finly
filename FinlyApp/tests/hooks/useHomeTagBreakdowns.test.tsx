import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react-native';
import { useHomeTagBreakdowns } from '../../src/hooks/useHomeTagBreakdowns';
import { sortTags } from '../../src/utils/tagSort';
import { SORT_DIRECTIONS, TAG_SORT_BY, TRANSACTION_TYPES, PERIODS, UNTAGGED_ID } from '../../src/constants/types';
import type { Account, Category, Tag } from '../../src/database/types';

const breakdown = vi.fn();

vi.mock('../../src/database', () => ({
  transactionRepository: {
    breakdownByCategoriesAndTags: (...args: unknown[]) => breakdown(...args),
  },
}));

const account = { id: 1, user_id: 1, name: 'Wallet', is_total: 0 } as Account;
const category = { id: 1, user_id: 1, name: 'Food', type: 'expense' } as Category;
const tag = (id: number, name: string): Tag => ({
  id,
  user_id: 1,
  name,
  created_at: '2026-01-01 00:00:00',
});

const baseParams = {
  activeAccount: account,
  activeType: TRANSACTION_TYPES.expense,
  activePeriod: PERIODS.month,
  selectedDate: new Date(2026, 5, 15),
  customDate: { start: new Date(2026, 0, 1), end: new Date(2026, 11, 31) },
  firstDayOfWeek: 1 as const,
  activeTagIds: [],
  categories: [category],
  transactionsVersion: 0,
};

describe('useHomeTagBreakdowns', () => {
  beforeEach(() => {
    breakdown.mockReset();
  });

  it('orders breakdown rows by the saved tag order with untagged last', async () => {
    const tags = [tag(1, 'Beta'), tag(2, 'Alpha'), tag(3, 'Gamma')];
    const tagOrder = sortTags(tags, TAG_SORT_BY.name, SORT_DIRECTIONS.asc, new Map());
    breakdown.mockResolvedValue(new Map([
      [1, [
        { tag_id: 3, name: 'Gamma', total: 30 },
        { tag_id: UNTAGGED_ID, name: 'Untagged', total: 5 },
        { tag_id: 1, name: 'Beta', total: 20 },
        { tag_id: 2, name: 'Alpha', total: 10 },
      ]],
    ]));

    const { result } = await renderHook(() => useHomeTagBreakdowns({
      ...baseParams,
      tags,
      tagOrder,
    }));

    await waitFor(() => expect(result.current.get(1)).toBeTruthy());
    expect(result.current.get(1)?.map(row => row.name)).toEqual(['Alpha', 'Beta', 'Gamma', 'Untagged']);
  });
});
