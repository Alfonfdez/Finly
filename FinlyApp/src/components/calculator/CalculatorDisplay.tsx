import { View, Text, StyleSheet } from 'react-native';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { isWeb } from '../../utils/platform';
import { t } from '../../i18n';
import { FONT_SIZES } from '../../constants/fontSizes';
import { SPACING } from '../../constants/spacing';
import { FONT_WEIGHTS } from '../../constants/fontWeights';

interface Props {
  expression: string;
  hasError: boolean;
  resultDisplay: number | null;
}

export default function CalculatorDisplay({ expression, hasError, resultDisplay }: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = t();
  const displayHeight = fs(FONT_SIZES.title) * 1.4 * 2 + fs(FONT_SIZES.display) * 1.4 + 32;

  return (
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
  );
}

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
});
