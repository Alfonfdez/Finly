import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import DateIcon from '../DateIcon';
import { PERIODS } from '../../constants/types';
import { BUTTON_BORDER_RADIUS } from '../componentStyles';
import { ICON_SIZES } from '../../constants/icons';
import { FONT_SIZES } from '../../constants/fontSizes';
import { SPACING } from '../../constants/spacing';
import { FONT_WEIGHTS } from '../../constants/fontWeights';

interface Props {
  period: typeof PERIODS[keyof typeof PERIODS];
  dateText: string;
  rangeLines: { start: string; end: string } | null;
  onOpen?: () => void;
}

export default function CalendarPickerButton({ period, dateText, rangeLines, onOpen }: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();

  return (
    <TouchableOpacity
      style={[styles.button, period === PERIODS.custom && styles.buttonCustom, { backgroundColor: c.surface }]}
      onPress={onOpen}
      accessibilityRole="button"
      accessibilityLabel={rangeLines ? `${rangeLines.start}, ${rangeLines.end}` : dateText}
    >
      <DateIcon kind="calendar" size={ICON_SIZES.inline} color={c.primary} />
      {rangeLines ? (
        <View style={styles.rangeText}>
          <Text style={[styles.text, { color: c.primary, fontSize: fs(FONT_SIZES.body) }]}>{rangeLines.start}</Text>
          <Text style={[styles.text, { color: c.primary, fontSize: fs(FONT_SIZES.body) }]}>{rangeLines.end}</Text>
        </View>
      ) : (
        <Text style={[styles.text, { color: c.primary, fontSize: fs(FONT_SIZES.body) }]}>{dateText}</Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xsMid,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.smMid,
    borderRadius: BUTTON_BORDER_RADIUS,
  },
  buttonCustom: {
    maxWidth: '100%',
  },
  text: { fontWeight: FONT_WEIGHTS.semibold, textAlign: 'center', flexShrink: 1 },
  rangeText: { flexShrink: 1, minWidth: 0 },
});
