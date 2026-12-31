import { describe, expect, it, beforeEach, vi } from 'vitest';
import { render, fireEvent } from '@testing-library/react-native';
import SelectableListAllRow from '../../src/components/SelectableListAllRow';
import type { SelectAndSearchController } from '../../src/hooks/useSelectAndSearch';
import { resetStub } from './helpers/configStub';

vi.mock('../../src/hooks/useStackedLayout', () => ({
  useStackedLayout: () => false,
}));

type SelectStub = Pick<SelectAndSearchController<number>, 'selectMode' | 'allSelected' | 'toggleSelectAll'>;

function makeSelect(overrides: Partial<SelectStub> = {}): SelectStub {
  return {
    selectMode: true,
    allSelected: vi.fn((_ids: number[]) => false),
    toggleSelectAll: vi.fn((_ids: number[]) => {}),
    ...overrides,
  };
}

describe('SelectableListAllRow', () => {
  beforeEach(() => {
    resetStub();
  });

  it('renders nothing when not selecting or when there are no visible rows', async () => {
    const hidden = await render(<SelectableListAllRow select={makeSelect({ selectMode: false })} visibleIds={[1, 2]} />);
    expect(hidden.queryByText('Select all')).toBeNull();

    const empty = await render(<SelectableListAllRow select={makeSelect()} visibleIds={[]} />);
    expect(empty.queryByText('Select all')).toBeNull();
  });

  it('uses standard list labels and toggles selection for all visible ids', async () => {
    const select = makeSelect();
    const view = await render(<SelectableListAllRow select={select} visibleIds={[1, 2]} />);

    expect(view.getByText('Select all')).toBeTruthy();
    expect(view.getByText('2 items')).toBeTruthy();

    await fireEvent.press(view.getByText('Select all'));
    expect(select.toggleSelectAll).toHaveBeenCalledWith([1, 2]);
  });

  it('shows Deselect all and supports custom labels', async () => {
    const select = makeSelect({ allSelected: vi.fn((_ids: number[]) => true) });
    const view = await render(
      <SelectableListAllRow
        select={select}
        visibleIds={[7, 8, 9]}
        countLabel="3 photos"
        selectAllLabel="Select all photos"
        deselectAllLabel="Deselect all photos"
      />,
    );

    expect(view.getByText('Deselect all photos')).toBeTruthy();
    expect(view.getByText('3 photos')).toBeTruthy();
    expect(view.queryByText('Select all photos')).toBeNull();
  });
});
