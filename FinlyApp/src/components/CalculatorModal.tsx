import { useState, useCallback, useMemo, useRef } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { useResetOnOpen } from '../hooks/useResetOnOpen';
import { ICONS } from '../constants/icons';
import { t } from '../i18n';
import { evaluate } from '../utils/calculator';
import { isWeb } from '../utils/platform';
import { BUTTON_BORDER_RADIUS, PRESSED_OPACITY, MUTED_OPACITY } from './componentStyles';
import { CALC_KEYS } from '../constants/types';
import { WHITE } from '../constants/themes';
import ModalShell from './ModalShell';
import ModalFooter from './ModalFooter';
import FullScreenModalHeader from './FullScreenModalHeader';
import { FONT_SIZES } from '../constants/fontSizes';
import { SPACING } from '../constants/spacing';
import { FONT_WEIGHTS } from '../constants/fontWeights';

interface Props {
  visible: boolean;
  onAccept: (result: string) => void;
  onCancel: () => void;
}

const BUTTONS = [
  ['7', '8', '9', CALC_KEYS.divide],
  ['4', '5', '6', CALC_KEYS.multiply],
  ['1', '2', '3', CALC_KEYS.subtract],
  [CALC_KEYS.clear, '0', CALC_KEYS.decimal, CALC_KEYS.add],
  [CALC_KEYS.backspace, '', '', CALC_KEYS.equals],
];

const OP_KEYS = new Set<string>([
  CALC_KEYS.add,
  CALC_KEYS.subtract,
  CALC_KEYS.multiply,
  CALC_KEYS.divide,
]);

export default function CalculatorModal({ visible, onAccept, onCancel }: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const [expression, setExpression] = useState('');
  const [hasError, setHasError] = useState(false);
  const justEvaluated = useRef(false);

  const expressionRef = useRef('');
  expressionRef.current = expression;

  const resetCalculator = useCallback(() => {
    setExpression('');
    setHasError(false);
    justEvaluated.current = false;
  }, []);
  useResetOnOpen(visible, resetCalculator);

  const displayHeight = fs(FONT_SIZES.title) * 1.4 * 2 + fs(FONT_SIZES.display) * 1.4 + 32;

  const resultDisplay = useMemo(() => {
    if (!expression) return null;
    const { result, error } = evaluate(expression);
    if (error) return null;
    return result;
  }, [expression]);

  const handleButton = useCallback((btn: string) => {
    if (btn === CALC_KEYS.clear) {
      resetCalculator();
      return;
    }
    if (btn === CALC_KEYS.backspace) {
      setExpression(prev => prev.slice(0, -1));
      setHasError(false);
      justEvaluated.current = false;
      return;
    }
    if (btn === CALC_KEYS.equals) {
      const { result, error } = evaluate(expressionRef.current);
      setHasError(error);
      if (!error && result !== null) {
        setExpression(String(result));
        justEvaluated.current = true;
      } else {
        justEvaluated.current = false;
      }
      return;
    }

    const startsNew = justEvaluated.current && !OP_KEYS.has(btn);
    setHasError(false);
    justEvaluated.current = false;
    setExpression(prev => {
      if (startsNew) return btn === CALC_KEYS.decimal ? `0${btn}` : btn;
      const lastChar = prev.slice(-1);
      if (OP_KEYS.has(btn)) {
        if (!prev) return btn === CALC_KEYS.subtract ? prev + btn : prev;
        if (OP_KEYS.has(lastChar)) {
          return prev.slice(0, -1) + btn;
        }
      }
      if (btn === CALC_KEYS.decimal) {
        const lastNumber = prev.split(/[+\-*/]/).pop() || '';
        if (lastNumber.includes('.')) return prev;
      }
      return prev + btn;
    });
  }, [resetCalculator]);

  const handleAccept = useCallback(() => {
    if (resultDisplay !== null && resultDisplay > 0 && !hasError) {
      onAccept(String(resultDisplay));
    }
  }, [resultDisplay, hasError, onAccept]);

  const labels = t();

  const getButtonBg = (btn: string) => {
    if (OP_KEYS.has(btn)) return c.primary;
    if (btn === CALC_KEYS.equals) return c.green;
    if (btn === CALC_KEYS.clear) return c.red;
    if (btn === CALC_KEYS.backspace) return c.border;
    return c.surface;
  };

  const getButtonFg = (btn: string) => {
    if (OP_KEYS.has(btn) || btn === CALC_KEYS.equals || btn === CALC_KEYS.clear) return WHITE;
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
        onPress={() => handleButton(btn)}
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

  const content = (
    <>
      <FullScreenModalHeader title={labels.calc_title} icon={ICONS.calculator} />

      <View
        style={[
          styles.displayArea,
          isWeb ? { height: displayHeight } : { flex: 1, minHeight: displayHeight },
        ]}
      >
        <Text
          style={[styles.expression, { color: c.textSecondary, fontSize: fs(FONT_SIZES.title) }]}
          numberOfLines={2}
        >
          {expression || ' '}
        </Text>
        <Text
          style={[
            styles.result,
            {
              color: hasError ? c.red : c.text,
              fontSize: fs(FONT_SIZES.display),
            },
          ]}
          numberOfLines={1}
        >
          {hasError
            ? labels.calc_error
            : resultDisplay !== null
              ? `= ${resultDisplay}`
              : ' '}
        </Text>
      </View>

      <View style={isWeb ? webStyles.keyboard : mobileStyles.keyboard}>
        {BUTTONS.map((row, rowIdx) => (
          <View key={rowIdx} style={isWeb ? webStyles.row : mobileStyles.row}>
            {row.map((btn, colIdx) => renderButton(btn, rowIdx, colIdx))}
          </View>
        ))}
      </View>

      <ModalFooter
        cancelLabel={labels.calc_cancel}
        confirmLabel={labels.calc_accept}
        onCancel={onCancel}
        onConfirm={handleAccept}
        confirmDisabled={resultDisplay === null || resultDisplay <= 0 || hasError}
        borderTop
        horizontalInset={16}
        containerPaddingBottom={12}
        verticalPadding={14}
        textSize={16}
        disabledBg={c.border}
      />
    </>
  );

  if (isWeb) {
    return (
      <ModalShell visible={visible} onClose={onCancel} padding={0} overlayPadding={0} backgroundColor={c.background} maxHeight={undefined}>
        {content}
      </ModalShell>
    );
  }

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <SafeAreaView style={[mobileStyles.container, { backgroundColor: c.background }]}>
        {content}
      </SafeAreaView>
    </Modal>
  );
}

const KEY_WIDTH = 72;
const KEY_HEIGHT = 52;

const styles = StyleSheet.create({
  displayArea: {
    justifyContent: 'flex-end',
    alignItems: 'flex-end',
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.md,
  },
  expression: {
    textAlign: 'right',
    marginBottom: SPACING.xs,
  },
  result: {
    fontWeight: FONT_WEIGHTS.bold,
    textAlign: 'right',
  },
  buttonText: {
    fontWeight: FONT_WEIGHTS.semibold,
  },
  buttonDisabled: {
    opacity: MUTED_OPACITY,
  },
});

const mobileStyles = StyleSheet.create({
  container: { flex: 1 },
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
