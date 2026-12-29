import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, fireEvent } from '@testing-library/react-native';
import { resetStub } from './helpers/configStub';
import Fab from '../../src/components/Fab';
import { FAB_ELEVATION, PILL_RADIUS } from '../../src/components/componentStyles';
import { FAB_SIZE } from '../../src/constants/layout';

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

describe('Fab', () => {
  beforeEach(() => {
    resetStub();
  });

  it('renders with the given accessibility label', async () => {
    const view = await render(<Fab onPress={() => {}} accessibilityLabel="Add transaction" />);

    expect(view.getByLabelText('Add transaction')).toBeTruthy();
  });

  it('renders a plus icon in the background color', async () => {
    const view = await render(<Fab onPress={() => {}} accessibilityLabel="Add" />);

    const icon = view.getByText('add');
    expect(icon.props.size).toBe(28);
    expect(icon.props.color).toBe('#0F172A');
  });

  it('sizes the button as a circle in the primary color', async () => {
    const view = await render(<Fab onPress={() => {}} accessibilityLabel="Add" />);

    const style = flattenStyle(view.root!.props.style);
    expect(style.width).toBe(FAB_SIZE);
    expect(style.height).toBe(FAB_SIZE);
    expect(style.borderRadius).toBe(PILL_RADIUS);
    expect(style.backgroundColor).toBe('#22D3EE');
  });

  it('fires onPress when pressed', async () => {
    const onPress = vi.fn();
    const view = await render(<Fab onPress={onPress} accessibilityLabel="Add" />);

    await fireEvent.press(view.getByLabelText('Add'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('casts a native elevation shadow', async () => {
    const view = await render(<Fab onPress={() => {}} accessibilityLabel="Add" />);

    const style = flattenStyle(view.root!.props.style);
    expect(style.elevation).toBe(FAB_ELEVATION);
    expect(style.shadowColor).toBe('#000000');
  });
});
