import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { t } from '../../i18n';
import { RECURRENCE_FREQUENCIES, type RecurrenceFrequency } from '../../constants/types';
import { recurrenceFrequencyLabels } from '../../utils/recurrenceSummary';
import { ariaPressed } from '../../utils/accessibility';
import { PILL_RADIUS, BORDER_WIDTH } from '../componentStyles';
import { FONT_SIZES } from '../../constants/fontSizes';
import { SPACING } from '../../constants/spacing';
import { FONT_WEIGHTS } from '../../constants/fontWeights';

interface Props {
  frequency: RecurrenceFrequency;
  onChangeFrequency: (frequency: RecurrenceFrequency) => void;
}

const FREQUENCIES: RecurrenceFrequency[] = [
  RECURRENCE_FREQUENCIES.daily,
  RECURRENCE_FREQUENCIES.weekly,
  RECURRENCE_FREQUENCIES.monthly,
  RECURRENCE_FREQUENCIES.yearly,
];

export default function RepeatFrequencyChips({ frequency, onChangeFrequency }: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = t();
  const frequencyLabels = recurrenceFrequencyLabels(labels);

  return (
    <>
      <Text style={[styles.label, { color: c.textSecondary, fontSize: fs(FONT_SIZES.small) }]}>
        {labels.repeat_frequency}
      </Text>
      <View style={styles.chips}>
        {FREQUENCIES.map((value) => {
          const active = value === frequency;
          return (
            <TouchableOpacity
              key={value}
              style={[
                styles.chip,
                {
                  backgroundColor: active ? c.primary : 'transparent',
                  borderColor: active ? c.primary : c.border,
                },
              ]}
              onPress={() => onChangeFrequency(value)}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              {...ariaPressed(active)}
            >
              <Text style={[styles.chipText, { color: active ? c.background : c.text, fontSize: fs(FONT_SIZES.compact) }]}>
                {frequencyLabels[value]}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  label: {
    fontWeight: FONT_WEIGHTS.medium,
    marginTop: SPACING.md,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginTop: SPACING.sm,
  },
  chip: {
    borderRadius: PILL_RADIUS,
    borderWidth: BORDER_WIDTH.hairline,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xsMid,
  },
  chipText: {
    fontWeight: FONT_WEIGHTS.semibold,
  },
});
