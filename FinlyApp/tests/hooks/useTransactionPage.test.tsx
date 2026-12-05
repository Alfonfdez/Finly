import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react-native';
import { useTransactionPage } from '../../src/hooks/useTransactionPage';
import type { Transaction } from '../../src/database/types';
import type { TransactionFilters } from '../../src/database/repositories/transactionRepo';
import { SORT_BY, SORT_DIRECTIONS, TRANSACTION_PAGE_SIZE } from '../../src/constants/types';

const list = vi.fn(async (_q: TransactionFilters = {}) => [] as Transaction[]);
const netByFilters = vi.fn(async (_q: TransactionFilters = {}) => 0);
const getTagsByTransactionIds = vi.fn(async (_ids: number[]) => [] as { transaction_id: number; tag_id: number; name: string }[]);

vi.mock('../../src/database', () => ({
  transactionRepository: {
    list: (q?: TransactionFilters) => list(q),
    netByFilters: (q?: TransactionFilters) => netByFilters(q),
    getTagsByTransactionIds: (ids: number[]) => getTagsByTransactionIds(ids),
  },
}));

vi.mock('@react-navigation/native', async () => {
  const React = await import('react');
  return {
    useFocusEffect: (cb: () => void | (() => void)) => {
      React.useEffect(cb, [cb]);
    },
  };
});

function tx(id: number, overrides: Partial<Transaction> = {}): Transaction {
  return {
    id,
    user_id: 1,
    account_id: 1,
    category_id: 1,
    type: 'expense',
    amount: 10,
    description: `tx ${id}`,
    date: '2026-01-15 10:00:00',
    created_at: '2026-01-15 10:00:00',
    updated_at: '2026-01-15 10:00:00',
    ...overrides,
  } as Transaction;
}

function rows(count: number): Transaction[] {
  return Array.from({ length: count }, (_, index) => tx(index + 1));
}

function pageOf(all: Transaction[], q: TransactionFilters = {}) {
  const offset = q.offset ?? 0;
  const end = q.limit === undefined ? undefined : offset + q.limit;
  return all.slice(offset, end);
}

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

const baseFilters: TransactionFilters = {
  account_id: 1,
  sortBy: SORT_BY.date,
  sortDirection: SORT_DIRECTIONS.desc,
};

describe('useTransactionPage', () => {
  beforeEach(() => {
    list.mockReset();
    netByFilters.mockReset().mockResolvedValue(0);
    getTagsByTransactionIds.mockReset().mockResolvedValue([]);
  });

  it('loads the first page with the SQL filters and exposes the aggregate balance', async () => {
    const all = rows(5);
    list.mockImplementation(async (q = {}) => pageOf(all, q));
    netByFilters.mockResolvedValue(120);

    const { result } = await renderHook(() => useTransactionPage({ filters: baseFilters }));

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(list).toHaveBeenCalledWith(expect.objectContaining({
      account_id: 1,
      limit: TRANSACTION_PAGE_SIZE,
      offset: 0,
    }));
    expect(result.current.rows.map(row => row.id)).toEqual([1, 2, 3, 4, 5]);
    expect(result.current.hasMore).toBe(false);
    expect(result.current.balance).toBe(120);
    expect(result.current.loading).toBe(false);
  });

  it('appends the next page until the list runs out', async () => {
    const all = rows(120);
    list.mockImplementation(async (q = {}) => pageOf(all, q));

    const { result } = await renderHook(() => useTransactionPage({ filters: baseFilters }));
    await waitFor(() => expect(result.current.rows).toHaveLength(50));
    expect(result.current.hasMore).toBe(true);

    await act(async () => { result.current.loadMore(); });
    await waitFor(() => expect(result.current.rows).toHaveLength(100));
    expect(list).toHaveBeenLastCalledWith(expect.objectContaining({ limit: 50, offset: 50 }));
    expect(result.current.hasMore).toBe(true);

    await act(async () => { result.current.loadMore(); });
    await waitFor(() => expect(result.current.rows).toHaveLength(120));
    expect(list).toHaveBeenLastCalledWith(expect.objectContaining({ limit: 50, offset: 100 }));
    expect(result.current.hasMore).toBe(false);

    // At the end there is nothing left to request.
    await act(async () => { result.current.loadMore(); });
    expect(list).toHaveBeenCalledTimes(3);
  });

  it('replaces the rows and starts at the first page when the filters change', async () => {
    const all = rows(120);
    list.mockImplementation(async (q = {}) => pageOf(all, q));

    const { result, rerender } = await renderHook(
      (props: TransactionFilters) => useTransactionPage({ filters: props }),
      { initialProps: baseFilters },
    );
    await waitFor(() => expect(result.current.rows).toHaveLength(50));
    await act(async () => { result.current.loadMore(); });
    await waitFor(() => expect(result.current.rows).toHaveLength(100));

    rerender({ ...baseFilters, type: 'income' });
    await waitFor(() => expect(list).toHaveBeenLastCalledWith(expect.objectContaining({ type: 'income', limit: 50, offset: 0 })));
    expect(result.current.rows).toHaveLength(50);
  });

  it('loads the whole filtered set and matches in memory while searching', async () => {
    const all = [
      tx(1, { description: 'Monthly rent', category_id: 1 }),
      tx(2, { description: 'Coffee', category_id: 1 }),
      tx(3, { description: 'Bus pass', category_id: 2 }),
    ];
    list.mockImplementation(async (q = {}) => pageOf(all, q));

    const { result } = await renderHook(() => useTransactionPage({
      filters: baseFilters,
      searchTerm: 'rent',
    }));
    await waitFor(() => expect(result.current.rows).toHaveLength(1));

    expect(list).toHaveBeenLastCalledWith(expect.objectContaining({ limit: undefined, offset: undefined }));
    expect(result.current.rows[0].id).toBe(1);
    expect(result.current.hasMore).toBe(false);
    expect(netByFilters).not.toHaveBeenCalled();

    // Search mode never pages.
    await act(async () => { result.current.loadMore(); });
    expect(list).toHaveBeenCalledTimes(1);
  });

  it('matches category, tag and account names while searching', async () => {
    const all = [
      tx(1, { description: '', account_id: 2, category_id: 7 }),
      tx(2, { description: '', account_id: 1, category_id: 1 }),
    ];
    list.mockImplementation(async (q = {}) => pageOf(all, q));
    getTagsByTransactionIds.mockResolvedValue([{ transaction_id: 2, tag_id: 9, name: 'Travel' }]);

    const category = { id: 7, name: 'Groceries' } as never;
    const wallet = { id: 2, name: 'Wallet' } as never;
    const { result, rerender } = await renderHook(
      (props: { searchTerm: string }) => useTransactionPage({
        filters: baseFilters,
        searchTerm: props.searchTerm,
        categoriesById: new Map([[7, category as never]]),
        accountsById: new Map([[2, wallet as never]]),
      }),
      { initialProps: { searchTerm: 'groceries' } },
    );
    await waitFor(() => expect(result.current.rows.map(row => row.id)).toEqual([1]));

    rerender({ searchTerm: 'wallet' });
    await waitFor(() => expect(result.current.rows.map(row => row.id)).toEqual([1]));

    rerender({ searchTerm: 'travel' });
    await waitFor(() => expect(result.current.rows.map(row => row.id)).toEqual([2]));
  });

  it('sums the matched rows for the balance while searching', async () => {
    const all = [
      tx(1, { description: 'Salary bonus', type: 'income', amount: 100 }),
      tx(2, { description: 'Salary correction', amount: 40 }),
      tx(3, { description: 'Coffee', amount: 5 }),
    ];
    list.mockImplementation(async (q = {}) => pageOf(all, q));

    const { result } = await renderHook(() => useTransactionPage({
      filters: baseFilters,
      searchTerm: 'salary',
    }));
    await waitFor(() => expect(result.current.rows).toHaveLength(2));
    expect(result.current.balance).toBe(60);
  });

  it('fetches the tag links of the loaded rows', async () => {
    const all = rows(3);
    list.mockImplementation(async (q = {}) => pageOf(all, q));
    getTagsByTransactionIds.mockResolvedValue([
      { transaction_id: 1, tag_id: 5, name: 'Work' },
      { transaction_id: 2, tag_id: 5, name: 'Work' },
    ]);

    const { result } = await renderHook(() => useTransactionPage({ filters: baseFilters }));
    await waitFor(() => expect(result.current.rows).toHaveLength(3));

    expect(getTagsByTransactionIds).toHaveBeenCalledWith([1, 2, 3]);
    expect(result.current.tagsByTransaction.get(1)?.map(tag => tag.name)).toEqual(['Work']);
    expect(result.current.tagsByTransaction.get(3)).toBeUndefined();
  });

  it('does not query until it is enabled', async () => {
    list.mockImplementation(async (q = {}) => pageOf(rows(5), q));

    await renderHook(() => useTransactionPage({ filters: baseFilters, enabled: false }));
    await act(async () => {});
    expect(list).not.toHaveBeenCalled();

    const { result } = await renderHook(() => useTransactionPage({ filters: baseFilters, enabled: true }));
    await waitFor(() => expect(result.current.rows).toHaveLength(5));
  });

  it('ignores a response from a superseded query', async () => {
    const first = deferred<Transaction[]>();
    const second = deferred<Transaction[]>();
    list
      .mockImplementationOnce(() => first.promise)
      .mockImplementationOnce(() => second.promise);

    const { result, rerender } = await renderHook(
      (props: TransactionFilters) => useTransactionPage({ filters: props }),
      { initialProps: baseFilters },
    );

    await act(async () => {
      rerender({ ...baseFilters, type: 'income' });
    });
    await act(async () => { second.resolve([tx(2, { type: 'income' })]); });
    await waitFor(() => expect(result.current.rows.map(row => row.id)).toEqual([2]));

    // The stale first request must not overwrite the newer result.
    await act(async () => { first.resolve([tx(1)]); });
    expect(result.current.rows.map(row => row.id)).toEqual([2]);
    // Flush the stale continuation before the next test shares the renderer.
    await act(async () => {});
  });
});
