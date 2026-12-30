import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react-native';
import { usePhotoDeleteFlow } from '../../src/hooks/usePhotoDeleteFlow';
import { photoRefKey, type PhotoRef } from '../../src/utils/photoQueries';

const mocks = vi.hoisted(() => ({
  refresh: vi.fn(),
  removePhotoRefs: vi.fn(async (_refs: PhotoRef[]) => ({ refsRemoved: 1, releasedUris: [] as string[] })),
  removePhotoUris: vi.fn(async (_uris: string[], _options?: { deleteFiles?: boolean }) => ({
    refsRemoved: 1,
    releasedUris: [] as string[],
  })),
}));

vi.mock('../../src/context/AppContext', () => ({
  useApp: () => ({ refresh: mocks.refresh }),
}));

vi.mock('../../src/database', () => ({
  transactionRepository: {
    removePhotoRefs: (refs: PhotoRef[]) => mocks.removePhotoRefs(refs),
    removePhotoUris: (uris: string[], options?: { deleteFiles?: boolean }) =>
      mocks.removePhotoUris(uris, options),
  },
}));

const refs: PhotoRef[] = [
  { transactionId: 1, uri: 'a' },
  { transactionId: 2, uri: 'b' },
];
const refsByKey = new Map(refs.map(ref => [photoRefKey(ref), ref]));
const selectedIds = new Set(refs.map(photoRefKey));

describe('usePhotoDeleteFlow', () => {
  beforeEach(() => {
    mocks.refresh.mockClear();
    mocks.removePhotoRefs.mockReset().mockResolvedValue({ refsRemoved: 1, releasedUris: [] });
    mocks.removePhotoUris.mockReset().mockResolvedValue({ refsRemoved: 1, releasedUris: [] });
  });

  it('deletes only the selected photo references and then refreshes', async () => {
    const onDone = vi.fn();
    const onReload = vi.fn(async () => {});
    const { result } = await renderHook(() => usePhotoDeleteFlow({
      selectedIds,
      refsByKey,
      missingUris: ['missing'],
      onDone,
      onReload,
    }));

    await act(async () => { result.current.openDeleteConfirm(); });
    expect(result.current.confirm).toBe('delete');
    await act(async () => { await result.current.acceptDelete(); });

    expect(mocks.removePhotoRefs).toHaveBeenCalledWith(refs);
    expect(mocks.removePhotoUris).not.toHaveBeenCalled();
    expect(onDone).toHaveBeenCalledTimes(1);
    expect(mocks.refresh).toHaveBeenCalledTimes(1);
    expect(onReload).toHaveBeenCalledTimes(1);
    expect(result.current.confirm).toBeNull();
  });

  it('removes missing references without deleting files', async () => {
    const onDone = vi.fn();
    const onReload = vi.fn(async () => {});
    const { result } = await renderHook(() => usePhotoDeleteFlow({
      selectedIds: new Set(),
      refsByKey: new Map(),
      missingUris: ['missing-1', 'missing-2'],
      onDone,
      onReload,
    }));

    await act(async () => { result.current.openMissingConfirm(); });
    expect(result.current.confirm).toBe('missing');
    await act(async () => { await result.current.acceptDelete(); });

    expect(mocks.removePhotoUris).toHaveBeenCalledWith(['missing-1', 'missing-2'], { deleteFiles: false });
    expect(mocks.removePhotoRefs).not.toHaveBeenCalled();
    expect(onDone).toHaveBeenCalledTimes(1);
    expect(mocks.refresh).toHaveBeenCalledTimes(1);
  });

  it('closes an empty confirmation without touching the database', async () => {
    const onDone = vi.fn();
    const { result } = await renderHook(() => usePhotoDeleteFlow({
      selectedIds: new Set(),
      refsByKey: new Map(),
      missingUris: [],
      onDone,
      onReload: vi.fn(async () => {}),
    }));

    await act(async () => { result.current.openDeleteConfirm(); });
    await act(async () => { await result.current.acceptDelete(); });

    expect(mocks.removePhotoRefs).not.toHaveBeenCalled();
    expect(mocks.removePhotoUris).not.toHaveBeenCalled();
    expect(onDone).not.toHaveBeenCalled();
    expect(result.current.confirm).toBeNull();
  });

  it('logs and alerts on failure without refreshing', async () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    mocks.removePhotoRefs.mockRejectedValueOnce(new Error('db failure'));
    const onDone = vi.fn();
    const onReload = vi.fn(async () => {});
    const { result } = await renderHook(() => usePhotoDeleteFlow({
      selectedIds: new Set([photoRefKey(refs[0])]),
      refsByKey,
      missingUris: [],
      onDone,
      onReload,
    }));

    await act(async () => { result.current.openDeleteConfirm(); });
    await act(async () => { await result.current.acceptDelete(); });

    expect(consoleErrorSpy).toHaveBeenCalled();
    expect(onDone).not.toHaveBeenCalled();
    expect(mocks.refresh).not.toHaveBeenCalled();
    expect(onReload).not.toHaveBeenCalled();
    expect(result.current.confirm).toBeNull();
    consoleErrorSpy.mockRestore();
  });
});
