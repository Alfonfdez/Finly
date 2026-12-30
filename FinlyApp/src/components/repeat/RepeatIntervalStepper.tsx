import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { t } from '../../i18n';
import { REPEAT_MAX_INTERVAL, REPEAT_MIN_INTERVAL } from '../../constants/types';
import { ariaStateFrom } from '../../utils/accessibility';
import { DISABLED_CONTROL_OPACITY, PILL_RADIUS, BORDER_WIDTH, SMALL_CONTROL_SIZE } from '../componentStyles';
import { ICONS, ICON_SIZES } from '../../constants/icons';
import { FONT_SIZES } from '../../constants/fontSizes';
import { SPACING } from '../../constants/spacing';
import { FONT_WEIGHTS } from '../../constants/fontWeights';

interface Props {
  interval: number;
  onChangeInterval: (interval: number) => void;
}

export default function RepeatIntervalStepper({ interval, onChangeInterval }: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = t();

  return (
    <View style={styles.intervalRow}>
      <Text style={[styles.label, { color: c.textSecondary, fontSize: fs(FONT_SIZES.small) }]}>
        {labels.repeat_interval}
      </Text>
      <View style={styles.stepper}>
        <TouchableOpacity
          style={[styles.stepperButton, { borderColor: c.border, opacity: interval <= REPEAT_MIN_INTERVAL ? DISABLED_CONTROL_OPACITY : 1 }]}
          onPress={() => onChangeInterval(Math.max(REPEAT_MIN_INTERVAL, interval - 1))}
          disabled={interval <= REPEAT_MIN_INTERVAL}
          accessibilityRole="button"
          accessibilityLabel={labels.a11y_decrease}
          accessibilityState={{ disabled: interval <= REPEAT_MIN_INTERVAL }}
          {...ariaStateFrom({ disabled: interval <= REPEAT_MIN_INTERVAL })}
        >
          <Ionicons name={ICONS.remove} size={ICON_SIZES.action} color={c.text} accessible={false} />
        </TouchableOpacity>
        <Text style={[styles.stepperValue, { color: c.text, fontSize: fs(FONT_SIZES.label) }]}>{interval}</Text>
        <TouchableOpacity
          style={[styles.stepperButton, { borderColor: c.border, opacity: interval >= REPEAT_MAX_INTERVAL ? DISABLED_CONTROL_OPACITY : 1 }]}
          onPress={() => onChangeInterval(Math.min(REPEAT_MAX_INTERVAL, interval + 1))}
          disabled={interval >= REPEAT_MAX_INTERVAL}
          accessibilityRole="button"
          accessibilityLabel={labels.a11y_increase}
          accessibilityState={{ disabled: interval >= REPEAT_MAX_INTERVAL }}
          {...ariaStateFrom({ disabled: interval >= REPEAT_MAX_INTERVAL })}
        >
          <Ionicons name={ICONS.add} size={ICON_SIZES.action} color={c.text} accessible={false} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const STEPPER_VALUE_MIN_WIDTH = 24;

const styles = StyleSheet.create({
  label: {
    fontWeight: FONT_WEIGHTS.medium,
    marginTop: SPACING.md,
  },
  intervalRow: {
    marginTop: SPACING.xs,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.lg,
    marginTop: SPACING.sm,
  },
  stepperButton: {
    width: SMALL_CONTROL_SIZE,
    height: SMALL_CONTROL_SIZE,
    borderRadius: PILL_RADIUS,
    borderWidth: BORDER_WIDTH.hairline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperValue: {
    minWidth: STEPPER_VALUE_MIN_WIDTH,
    textAlign: 'center',
    fontWeight: FONT_WEIGHTS.semibold,
  },
});
