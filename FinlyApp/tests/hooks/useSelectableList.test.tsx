import { describe, expect, it, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react-native';
import { useSelectAndSearch } from '../../src/hooks/useSelectAndSearch';
import { useSelectableList } from '../../src/hooks/useSelectableList';

type Props = {
  visibleIds: number[];
  showHeader: boolean;
  ready: boolean;
};

async function setup(initialProps: Props) {
  const setOptions = vi.fn();
  const navigation = { setOptions };
  const { result, rerender } = await renderHook(
    (props: Props) => {
      const select = useSelectAndSearch<number>();
      useSelectableList({
        navigation,
        select,
        visibleIds: props.visibleIds,
        showHeader: props.showHeader,
        ready: props.ready,
        headerRight: () => 'header',
      });
      return select;
    },
    { initialProps },
  );
  return { select: result, rerender, setOptions };
}

describe('useSelectableList', () => {
  it('installs the header actions when the screen has items', async () => {
    const { setOptions } = await setup({ visibleIds: [1, 2], showHeader: true, ready: true });
    await act(async () => {});

    expect(setOptions).toHaveBeenCalled();
    const options = setOptions.mock.calls[0][0] as { headerRight: () => unknown };
    expect(options.headerRight()).toBe('header');
  });

  it('prunes selected ids that a filter hides', async () => {
    const { select, rerender } = await setup({ visibleIds: [1, 2], showHeader: true, ready: true });
    await act(async () => { select.current.toggleItem(1); });
    await act(async () => { select.current.toggleItem(2); });
    expect([...select.current.selectedIds].sort()).toEqual([1, 2]);

    await act(async () => { rerender({ visibleIds: [2, 3], showHeader: true, ready: true }); });
    expect([...select.current.selectedIds]).toEqual([2]);
  });

  it('keeps the selection while the list is not ready', async () => {
    const { select, rerender } = await setup({ visibleIds: [1, 2], showHeader: true, ready: true });
    await act(async () => { select.current.toggleItem(1); });

    await act(async () => { rerender({ visibleIds: [2, 3], showHeader: true, ready: false }); });
    expect([...select.current.selectedIds]).toEqual([1]);

    await act(async () => { rerender({ visibleIds: [2, 3], showHeader: true, ready: true }); });
    expect(select.current.selectedIds.size).toBe(0);
  });
});
