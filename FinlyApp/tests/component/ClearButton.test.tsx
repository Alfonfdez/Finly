import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, fireEvent } from '@testing-library/react-native';
import { resetStub } from './helpers/configStub';
import ClearButton from '../../src/components/ClearButton';

function flattenStyle(style: unknown): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  const walk = (value: unknown) => {
    if (Array.isArray(value)) {
      value.forEach(walk);
    } else if (value && typeof value === 'object') {
      Object.assign(out, value);
    }
  };
  walk(style);
  return out;
}

describe('ClearButton', () => {
  beforeEach(() => {
    resetStub();
  });

  it('renders the close-circle icon', async () => {
    const view = await render(<ClearButton onPress={() => {}} accessibilityLabel="Clear" />);
    expect(view.getByText('close-circle')).toBeTruthy();
  });

  it('fires onPress when tapped', async () => {
    const onPress = vi.fn();
    const view = await render(<ClearButton onPress={onPress} accessibilityLabel="Clear" />);
    await fireEvent.press(view.getByText('close-circle'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('supports a compact icon size', async () => {
    const view = await render(
      <ClearButton onPress={() => {}} accessibilityLabel="Clear" size={18} />,
    );
    expect(view.getByText('close-circle').props.size).toBe(18);
  });

  it('sizes its layout box without a min-size that could stretch a row', async () => {
    const view = await render(<ClearButton onPress={() => {}} accessibilityLabel="Clear" size={18} />);
    const button = view.getByLabelText('Clear');
    const style = flattenStyle(button.props.style);
    expect(style.width).toBe(18);
    expect(style.height).toBe(18);
    expect(style.minWidth).toBeUndefined();
    expect(style.minHeight).toBeUndefined();
    expect(button.props.hitSlop).toBe(12);
  });

  it('keeps the icon (reserved slot) but is inert when not visible', async () => {
    const onPress = vi.fn();
    const view = await render(<ClearButton onPress={onPress} accessibilityLabel="Clear" visible={false} />);
    const icon = view.getByText('close-circle', { includeHiddenElements: true });
    expect(icon).toBeTruthy();
    await fireEvent.press(icon);
    expect(onPress).not.toHaveBeenCalled();
  });
});
