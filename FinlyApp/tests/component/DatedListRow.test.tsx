import { describe, expect, it, beforeEach, vi } from 'vitest';
import { render, fireEvent } from '@testing-library/react-native';
import DatedListRow from '../../src/components/DatedListRow';
import { resetStub } from './helpers/configStub';

describe('DatedListRow', () => {
  beforeEach(() => {
    resetStub();
  });

  it('renders title, subtitle, date meta and handles press in normal mode', async () => {
    const onPress = vi.fn();
    const view = await render(
      <DatedListRow
        title="Groceries"
        subtitle="Used in 3 transactions"
        dateLabel="Created 6 Oct 2026"
        accessibilityLabel="Groceries, Used in 3 transactions, Created 6 Oct 2026"
        selected={false}
        selectMode={false}
        onPress={onPress}
      />,
    );

    expect(view.getByText('Groceries')).toBeTruthy();
    expect(view.getByText('Used in 3 transactions')).toBeTruthy();
    expect(view.getByText('Created 6 Oct 2026')).toBeTruthy();
    expect(view.getByLabelText('Groceries, Used in 3 transactions, Created 6 Oct 2026')).toBeTruthy();
    await fireEvent.press(view.getByRole('button'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('uses checkbox semantics in select mode and forwards titleLines', async () => {
    const onPress = vi.fn();
    const view = await render(
      <DatedListRow
        title="Long comment"
        titleLines={2}
        subtitle="Used in 1 transaction"
        dateLabel="Last used 6 Oct 2026"
        accessibilityLabel="Long comment, Used in 1 transaction, Last used 6 Oct 2026"
        selected
        selectMode
        onPress={onPress}
      />,
    );

    expect(view.getByText('Long comment').props.numberOfLines).toBe(2);
    const row = view.getByRole('checkbox');
    expect(row.props.accessibilityState).toEqual({ checked: true });
    expect(view.queryByLabelText('Long comment, Used in 1 transaction, Last used 6 Oct 2026')).toBeTruthy();
    await fireEvent.press(row);
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
