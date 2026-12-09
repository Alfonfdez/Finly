import { describe, it, expect } from 'vitest';
import { StyleSheet, type StyleProp, type TextStyle } from 'react-native';
import { render } from '@testing-library/react-native';
import AmountText, { fitsRowSlot } from '../../src/components/AmountText';

const fontSizeOf = (node: { props: { style?: unknown } }) => {
  const flat = StyleSheet.flatten(node.props.style as StyleProp<TextStyle>);
  return flat?.fontSize;
};

const HUGE = '-11.009.000.014.473,95 €';

describe('AmountText', () => {
  it('keeps the same size whatever the length of the value', async () => {
    const small = await render(<AmountText text="9,99 €" size={15} />);
    const huge = await render(<AmountText text={HUGE} size={15} />);

    expect(fontSizeOf(small.getByText('9,99 €'))).toBe(15);
    expect(fontSizeOf(huge.getByText(HUGE))).toBe(15);
  });

  it('lets the currency fall to a second line instead of shrinking', async () => {
    const view = await render(<AmountText text={HUGE} size={15} />);
    expect(view.getByText(HUGE).props.numberOfLines).toBe(2);
  });

  it('can be pinned to a single line when the slot never wraps', async () => {
    const view = await render(<AmountText text={HUGE} size={15} lines={1} />);
    expect(view.getByText(HUGE).props.numberOfLines).toBe(1);
  });

  it('renders the full value, never a truncated one', async () => {
    const view = await render(<AmountText text={HUGE} size={15} />);
    expect(view.getByText(HUGE)).toBeTruthy();
  });

  it('reports when a value needs its own line instead of the right slot', async () => {
    const phone = 360;

    expect(fitsRowSlot('-99,99 €', 15, phone)).toBe(true);
    expect(fitsRowSlot('-999.999.999,99 €', 15, phone)).toBe(true);
    expect(fitsRowSlot(HUGE, 15, phone)).toBe(false);
  });
});
