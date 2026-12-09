import { describe, expect, it, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react-native';
import { AppState } from 'react-native';
import { useRecurringMaterialization } from '../../src/context/useRecurringMaterialization';

const mockMaterialize = vi.fn(async () => 0);

vi.mock('../../src/database/recurringService', () => ({
  materializeDueRecurring: () => mockMaterialize(),
}));

describe('useRecurringMaterialization', () => {
  it('materializes when the app becomes active and notifies once', async () => {
    mockMaterialize.mockClear();
    const onMaterialized = vi.fn();
    const handlers: ((state: string) => void)[] = [];
    const remove = vi.fn();
    const spy = vi.spyOn(AppState, 'addEventListener').mockImplementation(((
      _event: string,
      handler: (state: string) => void,
    ) => {
      handlers.push(handler);
      return { remove } as never;
    }) as never);

    try {
      const { unmount } = await renderHook(() => useRecurringMaterialization(onMaterialized));
      await act(async () => {});

      await act(async () => {
        for (const handler of handlers) handler('active');
      });

      expect(mockMaterialize).toHaveBeenCalledTimes(1);
      expect(onMaterialized).toHaveBeenCalledTimes(1);

      unmount();
      await act(async () => {});
      expect(remove).toHaveBeenCalled();
    } finally {
      spy.mockRestore();
    }
  });

  it('ignores background transitions', async () => {
    mockMaterialize.mockClear();
    const handlers: ((state: string) => void)[] = [];
    const spy = vi.spyOn(AppState, 'addEventListener').mockImplementation(((
      _event: string,
      handler: (state: string) => void,
    ) => {
      handlers.push(handler);
      return { remove: vi.fn() } as never;
    }) as never);

    try {
      const { unmount } = await renderHook(() => useRecurringMaterialization(() => {}));
      await act(async () => {});
      await act(async () => {
        for (const handler of handlers) handler('background');
      });
      expect(mockMaterialize).not.toHaveBeenCalled();
      unmount();
    } finally {
      spy.mockRestore();
    }
  });
});
