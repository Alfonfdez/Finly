import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react-native';
import type { Category, Transaction } from '../../src/database/types';
import { usePhotoLibrary } from '../../src/hooks/usePhotoLibrary';

const mocks = vi.hoisted(() => ({
  app: {
    categories: [] as Category[],
    transactionsVersion: 0,
    loading: false,
  },
  listWithPhotos: vi.fn(),
  getBackupBaseBytes: vi.fn(),
  listStoredPhotoFiles: vi.fn(() => [] as { name: string; size: number }[]),
  platform: { isWeb: false },
}));

vi.mock('../../src/context/AppContext', () => ({
  useApp: () => mocks.app,
}));

vi.mock('../../src/database', () => ({
  transactionRepository: { listWithPhotos: () => mocks.listWithPhotos() },
  getBackupBaseBytes: () => mocks.getBackupBaseBytes(),
}));

vi.mock('../../src/utils/photoStorage', () => ({
  listStoredPhotoFiles: () => mocks.listStoredPhotoFiles(),
}));

vi.mock('../../src/utils/platform', () => ({
  get isWeb() { return mocks.platform.isWeb; },
  get isNative() { return !mocks.platform.isWeb; },
  isAndroid: false,
  isAndroidPlatform: () => false,
}));

const category: Category = {
  id: 3, user_id: 1, name: 'Groceries', icon: 'cart', color: '#22D3EE', type: 'expense', created_at: '2026-01-01',
};

function transaction(id: number, photo: string): Transaction {
  return {
    id,
    account_id: 1,
    category_id: 3,
    type: 'expense',
    amount: 10,
    description: `tx ${id}`,
    photo: JSON.stringify([photo]),
    date: `2026-12-${20 + id} 10:00:00`,
    updated_at: null,
    created_at: `2026-12-${20 + id} 10:00:00`,
  };
}

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<T>((res, rej) => { resolve = res; reject = rej; });
  return { promise, resolve, reject };
}

describe('usePhotoLibrary', () => {
  beforeEach(() => {
    mocks.app = { categories: [category], transactionsVersion: 0, loading: false };
    mocks.platform.isWeb = false;
    mocks.listWithPhotos.mockReset();
    mocks.getBackupBaseBytes.mockReset();
    mocks.listStoredPhotoFiles.mockReset().mockReturnValue([]);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('loads transactions, categories, stored files and the backup base size', async () => {
    mocks.listWithPhotos.mockResolvedValue([transaction(1, 'data:image/jpeg;base64,QUJD')]);
    mocks.getBackupBaseBytes.mockResolvedValue(8000);
    mocks.listStoredPhotoFiles.mockReturnValue([{ name: 'photo_1_0.jpg', size: 3 }]);

    const { result } = await renderHook(() => usePhotoLibrary());
    await waitFor(() => expect(result.current.library).not.toBeNull());

    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBe(false);
    expect(result.current.library?.groups).toHaveLength(1);
    expect(result.current.library?.groups[0].transactions[0].photos[0]).toMatchObject({
      uri: 'data:image/jpeg;base64,QUJD', bytes: 3, missing: false, sharedWith: 1,
    });
    expect(result.current.library?.summary.storedBytes).toBe(3);
    expect(result.current.library?.summary.backupEstimate).toBeGreaterThan(8000);
  });

  it('uses the inline data URI sizes on web and reports no unlinked files', async () => {
    mocks.platform.isWeb = true;
    mocks.listWithPhotos.mockResolvedValue([transaction(1, 'data:image/jpeg;base64,QUJD')]);
    mocks.getBackupBaseBytes.mockResolvedValue(8000);

    const { result } = await renderHook(() => usePhotoLibrary());
    await waitFor(() => expect(result.current.library).not.toBeNull());

    expect(result.current.library?.summary.storedBytes).toBe(3);
    expect(result.current.library?.summary.unlinkedBytes).toBe(0);
    expect(mocks.listStoredPhotoFiles).toHaveBeenCalled();
  });

  it('reports an error when loading fails', async () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    mocks.listWithPhotos.mockRejectedValue(new Error('db down'));
    mocks.getBackupBaseBytes.mockResolvedValue(0);

    const { result } = await renderHook(() => usePhotoLibrary());
    await waitFor(() => expect(result.current.error).toBe(true));

    expect(result.current.loading).toBe(false);
    expect(result.current.library).toBeNull();
    expect(consoleErrorSpy).toHaveBeenCalled();
  });

  it('never lets a stale load overwrite a newer one', async () => {
    const tx1 = deferred<Transaction[]>();
    const base1 = deferred<number>();
    const tx2 = deferred<Transaction[]>();
    const base2 = deferred<number>();
    mocks.listWithPhotos
      .mockReturnValueOnce(tx1.promise)
      .mockReturnValueOnce(tx2.promise);
    mocks.getBackupBaseBytes
      .mockReturnValueOnce(base1.promise)
      .mockReturnValueOnce(base2.promise);

    const { result } = await renderHook(() => usePhotoLibrary());
    await act(async () => { void result.current.reload(); });

    await act(async () => {
      tx2.resolve([transaction(2, 'data:image/jpeg;base64,REVG')]);
      base2.resolve(9000);
    });
    await waitFor(() => expect(result.current.library?.groups[0].transactions[0].description).toBe('tx 2'));

    await act(async () => {
      tx1.resolve([transaction(1, 'data:image/jpeg;base64,QUJD')]);
      base1.resolve(1000);
    });
    expect(result.current.library?.groups[0].transactions[0].description).toBe('tx 2');
  });

  it('does not load while the app reference data is still loading', async () => {
    mocks.app = { categories: [category], transactionsVersion: 0, loading: true };
    mocks.listWithPhotos.mockResolvedValue([]);
    mocks.getBackupBaseBytes.mockResolvedValue(0);

    const { result, rerender } = await renderHook(() => usePhotoLibrary());
    expect(result.current.loading).toBe(true);
    expect(mocks.listWithPhotos).not.toHaveBeenCalled();

    mocks.listWithPhotos.mockResolvedValue([transaction(1, 'data:image/jpeg;base64,QUJD')]);
    mocks.app = { categories: [category], transactionsVersion: 0, loading: false };
    await rerender({});
    await waitFor(() => expect(result.current.library).not.toBeNull());
    expect(mocks.listWithPhotos).toHaveBeenCalledTimes(1);
  });
});
