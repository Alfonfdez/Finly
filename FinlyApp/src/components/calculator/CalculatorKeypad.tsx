import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { CALC_OPERATOR_KEYS } from '../../hooks/useCalculator';
import { isWeb } from '../../utils/platform';
import { BUTTON_BORDER_RADIUS, PRESSED_OPACITY, MUTED_OPACITY } from '../componentStyles';
import { CALC_KEYS } from '../../constants/types';
import { WHITE } from '../../constants/themes';
import { FONT_SIZES } from '../../constants/fontSizes';
import { SPACING } from '../../constants/spacing';
import { FONT_WEIGHTS } from '../../constants/fontWeights';

interface Props {
  expression: string;
  hasError: boolean;
  onPress: (btn: string) => void;
}

const BUTTONS = [
  ['7', '8', '9', CALC_KEYS.divide],
  ['4', '5', '6', CALC_KEYS.multiply],
  ['1', '2', '3', CALC_KEYS.subtract],
  [CALC_KEYS.clear, '0', CALC_KEYS.decimal, CALC_KEYS.add],
  [CALC_KEYS.backspace, '', '', CALC_KEYS.equals],
];

export default function CalculatorKeypad({ expression, hasError, onPress }: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();

  const getButtonBg = (btn: string) => {
    if (CALC_OPERATOR_KEYS.has(btn)) return c.primary;
    if (btn === CALC_KEYS.equals) return c.green;
    if (btn === CALC_KEYS.clear) return c.red;
    if (btn === CALC_KEYS.backspace) return c.border;
    return c.surface;
  };

  const getButtonFg = (btn: string) => {
    if (CALC_OPERATOR_KEYS.has(btn) || btn === CALC_KEYS.equals || btn === CALC_KEYS.clear) return WHITE;
    return c.text;
  };

  const renderButton = (btn: string, rowIdx: number, colIdx: number) => {
    if (btn === '') {
      return <View key={`${rowIdx}-${colIdx}`} style={isWeb ? webStyles.emptyCell : mobileStyles.emptyCell} />;
    }

    const disabled = btn === CALC_KEYS.equals && (!expression || hasError);
    const label = btn === CALC_KEYS.multiply ? '×' : btn === CALC_KEYS.divide ? '÷' : btn;
    const btnStyle = isWeb ? webStyles.button : mobileStyles.button;

    return (
      <TouchableOpacity
        key={`${rowIdx}-${colIdx}`}
        style={[
          btnStyle,
          { backgroundColor: getButtonBg(btn) },
          disabled && styles.buttonDisabled,
        ]}
        onPress={() => onPress(btn)}
        disabled={disabled}
        activeOpacity={PRESSED_OPACITY}
        accessibilityRole="button"
        accessibilityLabel={btn}
      >
        <Text style={[styles.buttonText, { color: getButtonFg(btn), fontSize: fs(FONT_SIZES.button) }]}>
          {label}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={isWeb ? webStyles.keyboard : mobileStyles.keyboard}>
      {BUTTONS.map((row, rowIdx) => (
        <View key={rowIdx} style={isWeb ? webStyles.row : mobileStyles.row}>
          {row.map((btn, colIdx) => renderButton(btn, rowIdx, colIdx))}
        </View>
      ))}
    </View>
  );
}

const KEY_WIDTH = 72;
const KEY_HEIGHT = 52;

const styles = StyleSheet.create({
  buttonText: {
    fontWeight: FONT_WEIGHTS.semibold,
  },
  buttonDisabled: {
    opacity: MUTED_OPACITY,
  },
});

const mobileStyles = StyleSheet.create({
  keyboard: {
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.sm,
  },
  row: {
    flexDirection: 'row',
    marginBottom: SPACING.sm,
  },
  button: {
    flex: 1,
    aspectRatio: 1.4,
    borderRadius: BUTTON_BORDER_RADIUS,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: SPACING.xs,
  },
  emptyCell: {
    flex: 1,
    marginHorizontal: SPACING.xs,
  },
});

const webStyles = StyleSheet.create({
  keyboard: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.sm,
  },
  row: {
    flexDirection: 'row',
    marginBottom: SPACING.sm,
    justifyContent: 'center',
  },
  button: {
    width: KEY_WIDTH,
    height: KEY_HEIGHT,
    borderRadius: BUTTON_BORDER_RADIUS,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: SPACING.xs,
  },
  emptyCell: {
    width: KEY_WIDTH,
    height: KEY_HEIGHT,
    marginHorizontal: SPACING.xs,
  },
});
