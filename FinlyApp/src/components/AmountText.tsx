import { Dimensions, Text, type StyleProp, type TextStyle } from 'react-native';

/** Measured on device: digits and separators take ~0.5-0.6 × the font size. */
const CHAR_WIDTH_FACTOR = 0.55;
/** Share of the row width the right slot may use (mirrors ListItemRow). */
const ROW_SLOT_SHARE = 0.48;
/** Gap kept between the value and the row edge. */
const SLOT_GAP = 8;

/**
 * Whether a value fits the right slot of a list row at the given size.
 * Rows use it to give the amount a line of its own instead of letting the
 * platform break a number in half (a 13-digit value does not fit beside the
 * category and the comment).
 */
export function fitsRowSlot(text: string, size: number, rowWidth = Dimensions.get('window').width): boolean {
  const slot = rowWidth * ROW_SLOT_SHARE - SLOT_GAP;
  return text.length * size * CHAR_WIDTH_FACTOR <= slot;
}

/**
 * The single renderer for money labels.
 *
 * The size is fixed: the same screen must not show one row in 15 px and the
 * next one in 11 px just because its amount has more digits. When a value does
 * not fit, the line breaks before the currency symbol and the symbol drops to a
 * second line, so every digit keeps the size of its neighbours. The full value
 * stays in the text (screen readers read it whole) and on the details screens.
 */
interface Props {
  text: string;
  /** Fixed size in px (already scaled through `useFontSize`). */
  size: number;
  color?: string;
  style?: StyleProp<TextStyle>;
  /** Line budget: 1 for slots that can never wrap, 2 to let the symbol follow. */
  lines?: 1 | 2;
}

export default function AmountText({ text, size, color, style, lines = 2 }: Props) {
  return (
    <Text numberOfLines={lines} style={[{ color, fontSize: size }, style]}>
      {text}
    </Text>
  );
}
