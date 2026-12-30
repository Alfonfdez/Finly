import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react-native';
import { usePhotoDeleteFlow } from '../../src/hooks/usePhotoDeleteFlow';

const mocks = vi.hoisted(() => ({
  refresh: vi.fn(),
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
    removePhotoUris: (uris: string[], options?: { deleteFiles?: boolean }) =>
      mocks.removePhotoUris(uris, options),
  },
}));

describe('usePhotoDeleteFlow', () => {
  beforeEach(() => {
    mocks.refresh.mockClear();
    mocks.removePhotoUris.mockReset().mockResolvedValue({ refsRemoved: 1, releasedUris: [] });
  });

  it('deletes selected photo URIs with file cleanup and then refreshes', async () => {
    const onDone = vi.fn();
    const onReload = vi.fn(async () => {});
    const { result } = await renderHook(() => usePhotoDeleteFlow({
      selectedUris: ['a', 'b'],
      missingUris: ['missing'],
      onDone,
      onReload,
    }));

    await act(async () => { result.current.openDeleteConfirm(); });
    expect(result.current.confirm).toBe('delete');
    await act(async () => { await result.current.acceptDelete(); });

    expect(mocks.removePhotoUris).toHaveBeenCalledWith(['a', 'b'], { deleteFiles: true });
    expect(onDone).toHaveBeenCalledTimes(1);
    expect(mocks.refresh).toHaveBeenCalledTimes(1);
    expect(onReload).toHaveBeenCalledTimes(1);
    expect(result.current.confirm).toBeNull();
  });

  it('removes missing references without deleting files', async () => {
    const onDone = vi.fn();
    const onReload = vi.fn(async () => {});
    const { result } = await renderHook(() => usePhotoDeleteFlow({
      selectedUris: [],
      missingUris: ['missing-1', 'missing-2'],
      onDone,
      onReload,
    }));

    await act(async () => { result.current.openMissingConfirm(); });
    expect(result.current.confirm).toBe('missing');
    await act(async () => { await result.current.acceptDelete(); });

    expect(mocks.removePhotoUris).toHaveBeenCalledWith(['missing-1', 'missing-2'], { deleteFiles: false });
    expect(onDone).toHaveBeenCalledTimes(1);
    expect(mocks.refresh).toHaveBeenCalledTimes(1);
  });

  it('closes an empty confirmation without touching the database', async () => {
    const onDone = vi.fn();
    const { result } = await renderHook(() => usePhotoDeleteFlow({
      selectedUris: [],
      missingUris: [],
      onDone,
      onReload: vi.fn(async () => {}),
    }));

    await act(async () => { result.current.openDeleteConfirm(); });
    await act(async () => { await result.current.acceptDelete(); });

    expect(mocks.removePhotoUris).not.toHaveBeenCalled();
    expect(onDone).not.toHaveBeenCalled();
    expect(result.current.confirm).toBeNull();
  });

  it('logs and alerts on failure without refreshing', async () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    mocks.removePhotoUris.mockRejectedValueOnce(new Error('db failure'));
    const onDone = vi.fn();
    const onReload = vi.fn(async () => {});
    const { result } = await renderHook(() => usePhotoDeleteFlow({
      selectedUris: ['a'],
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
