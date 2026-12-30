import { describe, it, expect, beforeEach, vi } from 'vitest';
import type { ComponentProps } from 'react';
import { StyleSheet } from 'react-native';
import { render, fireEvent } from '@testing-library/react-native';
import { resetStub } from './helpers/configStub';
import SelectAllRow from '../../src/components/SelectAllRow';

const layout = vi.hoisted(() => ({ stacked: false }));
vi.mock('../../src/hooks/useStackedLayout', () => ({
  useStackedLayout: () => layout.stacked,
}));

type Props = ComponentProps<typeof SelectAllRow>;

function makeProps(over: Partial<Props> = {}): Props {
  return {
    allSelected: false,
    countLabel: '3 items',
    selectAllLabel: 'Select all',
    deselectAllLabel: 'Deselect all',
    onToggle: vi.fn(),
    ...over,
  };
}

describe('SelectAllRow', () => {
  beforeEach(() => {
    resetStub();
    layout.stacked = false;
  });

  it('shows Select all with the count and fires onToggle when pressed', async () => {
    const props = makeProps();
    const view = await render(<SelectAllRow {...props} />);
    expect(view.getByText('Select all')).toBeTruthy();
    expect(view.getByText('3 items')).toBeTruthy();
    expect(view.getByText('Select all').props.numberOfLines).toBe(1);
    await fireEvent.press(view.getByText('Select all'));
    expect(props.onToggle).toHaveBeenCalledTimes(1);
  });

  it('exposes the checkbox state to assistive tech', async () => {
    const view = await render(<SelectAllRow {...makeProps({ allSelected: true })} />);
    const row = view.getByRole('checkbox');
    expect(row.props.accessibilityState).toEqual({ checked: true, disabled: false });
  });

  it('shows Deselect all when everything is selected', async () => {
    const view = await render(<SelectAllRow {...makeProps({ allSelected: true })} />);
    expect(view.getByText('Deselect all')).toBeTruthy();
    expect(view.queryByText('Select all')).toBeNull();
  });

  it('does not fire when disabled', async () => {
    const props = makeProps({ disabled: true });
    const view = await render(<SelectAllRow {...props} />);
    await fireEvent.press(view.getByText('Select all'));
    expect(props.onToggle).not.toHaveBeenCalled();
  });

  it('stacks the label above the count and allows two lines at large text scale', async () => {
    layout.stacked = true;
    const view = await render(<SelectAllRow {...makeProps()} />);
    const label = view.getByText('Select all');
    expect(label.props.numberOfLines).toBe(2);
    const content = StyleSheet.flatten(label.parent?.props.style as never) as Record<string, unknown>;
    expect(content.flexDirection).toBe('column');
    expect(content.alignItems).toBe('stretch');
    const labelStyle = StyleSheet.flatten(label.props.style as never) as Record<string, unknown>;
    expect(labelStyle.alignSelf).toBe('stretch');
  });
});
