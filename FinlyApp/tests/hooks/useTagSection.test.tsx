import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react-native';
import { useTagSection } from '../../src/hooks/useTagSection';
import { resetStub } from '../component/helpers/configStub';
import type { Tag } from '../../src/database/types';

const tag = (id: number, name: string): Tag => ({
  id,
  user_id: 1,
  name,
  created_at: '2026-01-01 00:00:00',
});

describe('useTagSection', () => {
  beforeEach(() => {
    resetStub();
  });

  it('blocks duplicate create requests while one is in flight', async () => {
    let resolveCreate!: (value: boolean) => void;
    const createPromise = new Promise<boolean>((resolve) => { resolveCreate = resolve; });
    const onCreate = vi.fn(() => createPromise);
    const { result } = await renderHook(() => useTagSection({ tags: [], onCreate }));

    await act(async () => {
      result.current.openModal();
      result.current.handleNameChange('Work');
    });
    expect(result.current.isDisabled).toBe(false);

    let firstCreate!: Promise<void>;
    await act(async () => {
      firstCreate = result.current.handleCreate();
      void result.current.handleCreate();
      await Promise.resolve();
    });
    expect(onCreate).toHaveBeenCalledTimes(1);
    expect(result.current.isDisabled).toBe(true);

    await act(async () => {
      resolveCreate(true);
      await firstCreate;
    });
    expect(result.current.modalVisible).toBe(false);
    expect(result.current.newTag).toBe('');
    expect(result.current.isDisabled).toBe(true);
  });

  it('re-enables creation when the create request returns false', async () => {
    const onCreate = vi.fn().mockResolvedValue(false);
    const { result } = await renderHook(() => useTagSection({ tags: [], onCreate }));

    await act(async () => {
      result.current.openModal();
      result.current.handleNameChange('New tag');
    });
    await act(async () => { await result.current.handleCreate(); });

    expect(result.current.modalVisible).toBe(true);
    expect(result.current.isDisabled).toBe(false);
  });

  it('rejects an existing tag name before calling onCreate', async () => {
    const onCreate = vi.fn().mockResolvedValue(true);
    const { result } = await renderHook(() => useTagSection({ tags: [tag(1, 'Work')], onCreate }));

    await act(async () => {
      result.current.handleNameChange(' work ');
    });
    await act(async () => {
      await result.current.handleCreate();
    });

    expect(onCreate).not.toHaveBeenCalled();
    expect(result.current.error).toBeTruthy();
    expect(result.current.isDisabled).toBe(true);
  });
});
