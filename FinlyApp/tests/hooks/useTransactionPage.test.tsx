import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react-native';
import { useTransactionPage } from '../../src/hooks/useTransactionPage';
import { setLanguage } from '../../src/i18n';
import type { Account, Category, Transaction } from '../../src/database/types';
import type { TransactionFilters } from '../../src/database/repositories/transactionRepo';
import { SORT_BY, SORT_DIRECTIONS, TRANSACTION_PAGE_SIZE } from '../../src/constants/types';

const list = vi.fn(async (_q: TransactionFilters = {}) => [] as Transaction[]);
const netByFilters = vi.fn(async (_q: TransactionFilters = {}) => 0);
const getTagsByTransactionIds = vi.fn(async (_ids: number[]) => [] as { transaction_id: number; tag_id: number; name: string }[]);

const focusMock = vi.hoisted(() => {
  let focused = true;
  const listeners = new Set<() => void>();
  return {
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => { listeners.delete(listener); };
    },
    getSnapshot() {
      return focused;
    },
    setFocused(value: boolean) {
      focused = value;
      for (const listener of listeners) listener();
    },
    reset() {
      focused = true;
    },
  };
});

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
      const focused = React.useSyncExternalStore(
        focusMock.subscribe,
        focusMock.getSnapshot,
        focusMock.getSnapshot,
      );
      React.useEffect(() => {
        if (!focused) return undefined;
        return cb();
      }, [cb, focused]);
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

const groceries = { id: 7, name: 'Groceries' } as unknown as Category;
const wallet = { id: 2, name: 'Wallet' } as unknown as Account;
const categoriesById = new Map<number, Category>([[7, groceries]]);
const accountsById = new Map<number, Account>([[2, wallet]]);

describe('useTransactionPage', () => {
  beforeEach(() => {
    list.mockReset();
    netByFilters.mockReset().mockResolvedValue(0);
    getTagsByTransactionIds.mockReset().mockResolvedValue([]);
    focusMock.reset();
  });

  afterEach(() => setLanguage('en'));

  it('loads the first page with the SQL filters and exposes the aggregate balance', async () => {
    const all = rows(5);
    list.mockImplementation(async (q = {}) => pageOf(all, q));
    netByFilters.mockResolvedValue(120);

    const { result } = await renderHook(() => useTransactionPage({ filters: baseFilters }));

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(list).toHaveBeenCalledWith(expect.objectContaining({
      account_id: 1,
      // One extra row is the look-ahead that tells whether another page exists.
      limit: TRANSACTION_PAGE_SIZE + 1,
      offset: 0,
    }));
    expect(result.current.rows.map(row => row.id)).toEqual([1, 2, 3, 4, 5]);
    expect(result.current.hasMore).toBe(false);
    expect(result.current.balance).toBe(120);
    expect(result.current.loading).toBe(false);
  });

  it('appends the next page until the list runs out, without re-running the aggregate', async () => {
    const all = rows(120);
    list.mockImplementation(async (q = {}) => pageOf(all, q));
    netByFilters.mockResolvedValue(500);

    const { result } = await renderHook(() => useTransactionPage({ filters: baseFilters }));
    await waitFor(() => expect(result.current.rows).toHaveLength(50));
    expect(result.current.hasMore).toBe(true);
    expect(result.current.balance).toBe(500);
    expect(netByFilters).toHaveBeenCalledTimes(1);

    await act(async () => { result.current.loadMore(); });
    await waitFor(() => expect(result.current.rows).toHaveLength(100));
    expect(list).toHaveBeenLastCalledWith(expect.objectContaining({ limit: TRANSACTION_PAGE_SIZE + 1, offset: 50 }));
    expect(result.current.hasMore).toBe(true);
    expect(result.current.balance).toBe(500);
    expect(netByFilters).toHaveBeenCalledTimes(1);

    await act(async () => { result.current.loadMore(); });
    await waitFor(() => expect(result.current.rows).toHaveLength(120));
    expect(list).toHaveBeenLastCalledWith(expect.objectContaining({ limit: TRANSACTION_PAGE_SIZE + 1, offset: 100 }));
    expect(result.current.hasMore).toBe(false);

    // At the end there is nothing left to request.
    await act(async () => { result.current.loadMore(); });
    expect(list).toHaveBeenCalledTimes(3);
    expect(netByFilters).toHaveBeenCalledTimes(1);
  });

  it('stops at an exact page-size multiple without an extra request', async () => {
    const all = rows(100);
    list.mockImplementation(async (q = {}) => pageOf(all, q));

    const { result } = await renderHook(() => useTransactionPage({ filters: baseFilters }));
    await waitFor(() => expect(result.current.rows).toHaveLength(50));
    expect(result.current.hasMore).toBe(true);

    await act(async () => { result.current.loadMore(); });
    await waitFor(() => expect(result.current.rows).toHaveLength(100));

    // The last page was full, but the look-ahead row proved there is no next page.
    expect(result.current.hasMore).toBe(false);
    await act(async () => { result.current.loadMore(); });
    expect(list).toHaveBeenCalledTimes(2);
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
    await waitFor(() => expect(list).toHaveBeenLastCalledWith(expect.objectContaining({ type: 'income', limit: TRANSACTION_PAGE_SIZE + 1, offset: 0 })));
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
      searchDebounceMs: 0,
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

    const { result, rerender } = await renderHook(
      (props: { searchTerm: string }) => useTransactionPage({
        filters: baseFilters,
        searchTerm: props.searchTerm,
        categoriesById,
        accountsById,
        searchDebounceMs: 0,
      }),
      { initialProps: { searchTerm: 'groceries' } },
    );
    await waitFor(() => expect(result.current.rows.map(row => row.id)).toEqual([1]));

    rerender({ searchTerm: 'wallet' });
    await waitFor(() => expect(result.current.rows.map(row => row.id)).toEqual([1]));

    rerender({ searchTerm: 'travel' });
    await waitFor(() => expect(result.current.rows.map(row => row.id)).toEqual([2]));
  });

  it('re-runs an active search when the language changes', async () => {
    const all = [tx(1, { description: '', account_id: 1 })];
    list.mockImplementation(async (q = {}) => pageOf(all, q));
    const defaultAccounts = new Map<number, Account>([
      [1, { id: 1, name: 'My Wallet' } as Account],
    ]);

    const { result, rerender } = await renderHook(
      (props: { language: string }) => useTransactionPage({
        filters: baseFilters,
        searchTerm: 'cartera',
        accountsById: defaultAccounts,
        searchLanguage: props.language,
        searchDebounceMs: 0,
      }),
      { initialProps: { language: 'en' } },
    );
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.rows).toHaveLength(0);

    setLanguage('es');
    rerender({ language: 'es' });
    await waitFor(() => expect(result.current.rows.map(row => row.id)).toEqual([1]));
  });

  it('re-runs an active search when the rule names arrive', async () => {
    const all = [tx(1, { description: 'Auto', recurring_rule_id: 5 })];
    list.mockImplementation(async (q = {}) => pageOf(all, q));

    const { result, rerender } = await renderHook(
      (props: { names: Map<number, string> }) => useTransactionPage({
        filters: baseFilters,
        searchTerm: 'rent',
        recurringNames: props.names,
        searchDebounceMs: 0,
      }),
      { initialProps: { names: new Map<number, string>() } },
    );
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.rows).toHaveLength(0);

    const callsBefore = list.mock.calls.length;
    rerender({ names: new Map([[5, 'Rent']]) });
    await waitFor(() => expect(result.current.rows.map(row => row.id)).toEqual([1]));
    expect(list.mock.calls.length).toBeGreaterThan(callsBefore);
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
      searchDebounceMs: 0,
    }));
    await waitFor(() => expect(result.current.rows).toHaveLength(2));
    expect(result.current.balance).toBe(60);
  });

  it('debounces a typed search and applies the latest term', async () => {
    const all = [tx(1, { description: 'Rent' }), tx(2, { description: 'Coffee' })];
    list.mockImplementation(async (q = {}) => pageOf(all, q));

    const { result, rerender } = await renderHook(
      (props: { term: string }) => useTransactionPage({
        filters: baseFilters,
        searchTerm: props.term,
        searchDebounceMs: 100,
      }),
      { initialProps: { term: '' } },
    );
    await waitFor(() => expect(result.current.rows).toHaveLength(2));
    const callsBefore = list.mock.calls.length;

    rerender({ term: 'ren' });
    await new Promise(resolve => setTimeout(resolve, 15));
    expect(list.mock.calls.length).toBe(callsBefore);

    await waitFor(() => expect(result.current.rows.map(row => row.id)).toEqual([1]));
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

  it('keeps the rows when a silent refresh fails', async () => {
    const all = rows(50);
    list.mockImplementation(async (q = {}) => pageOf(all, q));
    const onError = vi.fn();

    const { result } = await renderHook(() => useTransactionPage({ filters: baseFilters, onError }));
    await waitFor(() => expect(result.current.rows).toHaveLength(50));

    list.mockRejectedValueOnce(new Error('refresh failed'));
    await act(async () => { result.current.refresh(); });
    await waitFor(() => expect(onError).toHaveBeenCalledTimes(1));

    expect(result.current.error).toBeNull();
    expect(result.current.rows).toHaveLength(50);
    expect(result.current.loading).toBe(false);
  });

  it('reloads the rows already displayed when refreshing after a delete', async () => {
    const all = rows(120);
    list.mockImplementation(async (q = {}) => pageOf(all, q));

    const { result } = await renderHook(() => useTransactionPage({ filters: baseFilters }));
    await waitFor(() => expect(result.current.rows).toHaveLength(50));
    await act(async () => { result.current.loadMore(); });
    await waitFor(() => expect(result.current.rows).toHaveLength(100));
    await act(async () => { result.current.loadMore(); });
    await waitFor(() => expect(result.current.rows).toHaveLength(120));
    list.mockClear();

    await act(async () => { result.current.refresh(); });

    // Not one 50-row page: the 120 displayed rows (plus the look-ahead) are reloaded.
    await waitFor(() => expect(list).toHaveBeenCalledWith(expect.objectContaining({ limit: 121, offset: 0 })));
    await waitFor(() => expect(result.current.rows).toHaveLength(120));
  });

  it('shows the error state for a failed first page without alerting', async () => {
    list.mockRejectedValueOnce(new Error('load failed'));
    const onError = vi.fn();

    const { result } = await renderHook(() => useTransactionPage({ filters: baseFilters, onError }));
    await waitFor(() => expect(result.current.error).not.toBeNull());

    expect(onError).not.toHaveBeenCalled();
    expect(result.current.rows).toHaveLength(0);
    expect(result.current.loading).toBe(false);
  });

  it('keeps the rows and alerts when appending fails', async () => {
    const all = rows(120);
    list.mockImplementation(async (q = {}) => pageOf(all, q));
    const onError = vi.fn();

    const { result } = await renderHook(() => useTransactionPage({ filters: baseFilters, onError }));
    await waitFor(() => expect(result.current.rows).toHaveLength(50));

    list.mockRejectedValueOnce(new Error('page failed'));
    await act(async () => { result.current.loadMore(); });
    await waitFor(() => expect(onError).toHaveBeenCalledTimes(1));

    expect(result.current.error).toBeNull();
    expect(result.current.rows).toHaveLength(50);
    expect(result.current.loadingMore).toBe(false);
  });

  it('dedupes an overlapping page and keeps paging from the displayed count', async () => {
    const all = rows(150);
    list
      .mockImplementationOnce(async (q = {}) => pageOf(all, q))
      // Second page overlaps the first ten rows (41..91 instead of 51..101).
      .mockImplementationOnce(async (q = {}) => all.slice(40, 40 + (q.limit ?? TRANSACTION_PAGE_SIZE)))
      .mockImplementation(async (q = {}) => pageOf(all, q));

    const { result } = await renderHook(() => useTransactionPage({ filters: baseFilters }));
    await waitFor(() => expect(result.current.rows).toHaveLength(50));

    await act(async () => { result.current.loadMore(); });
    await waitFor(() => expect(result.current.rows).toHaveLength(90));
    expect(new Set(result.current.rows.map(row => row.id)).size).toBe(90);

    await act(async () => { result.current.loadMore(); });
    await waitFor(() => expect(list).toHaveBeenLastCalledWith(expect.objectContaining({ offset: 90, limit: TRANSACTION_PAGE_SIZE + 1 })));
    expect(new Set(result.current.rows.map(row => row.id)).size).toBe(result.current.rows.length);
  });

  it('reloads on focus even when the list is currently empty', async () => {
    list.mockResolvedValueOnce([]);
    const { result } = await renderHook(() => useTransactionPage({ filters: baseFilters }));
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.rows).toHaveLength(0);

    list.mockResolvedValue([tx(1)]);
    await act(async () => { focusMock.setFocused(false); });
    await act(async () => { focusMock.setFocused(true); });

    await waitFor(() => expect(result.current.rows.map(row => row.id)).toEqual([1]));
    expect(result.current.balance).toBe(0);
  });

  it('fetches only once for two load-more events in the same tick', async () => {
    const all = rows(120);
    list.mockImplementation(async (q = {}) => pageOf(all, q));

    const { result } = await renderHook(() => useTransactionPage({ filters: baseFilters }));
    await waitFor(() => expect(result.current.rows).toHaveLength(50));
    list.mockClear();

    await act(async () => {
      result.current.loadMore();
      result.current.loadMore();
    });
    await waitFor(() => expect(result.current.rows).toHaveLength(100));
    expect(list).toHaveBeenCalledTimes(1);
  });
});
