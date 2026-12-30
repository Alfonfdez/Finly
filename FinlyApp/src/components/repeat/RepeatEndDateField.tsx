import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { t } from '../../i18n';
import { formatDateLong } from '../../utils/dateFormat';
import { TEST_IDS } from '../../constants/testIds';
import { ICONS, ICON_SIZES } from '../../constants/icons';
import ClearButton from '../ClearButton';
import { BUTTON_BORDER_RADIUS, BORDER_WIDTH } from '../componentStyles';
import { FONT_SIZES } from '../../constants/fontSizes';
import { SPACING } from '../../constants/spacing';
import { FONT_WEIGHTS } from '../../constants/fontWeights';

interface Props {
  endDate: Date | null;
  onOpenEndDate: () => void;
  onClearEndDate: () => void;
}

export default function RepeatEndDateField({ endDate, onOpenEndDate, onClearEndDate }: Props) {
  const { activeColors: c, config } = useConfig();
  const fs = useFontSize();
  const labels = t();

  return (
    <>
      <Text style={[styles.label, { color: c.textSecondary, fontSize: fs(FONT_SIZES.small), marginTop: SPACING.md }]}>
        {labels.repeat_end_date}
      </Text>
      <View style={styles.endRow}>
        <TouchableOpacity
          testID={TEST_IDS.repeatEndDate}
          style={[styles.endField, { backgroundColor: c.surface, borderColor: c.border }]}
          onPress={onOpenEndDate}
          accessibilityRole="button"
          accessibilityLabel={labels.repeat_end_date}
        >
          <Text
            style={[styles.endText, { color: endDate ? c.text : c.textSecondary, fontSize: fs(FONT_SIZES.body) }]}
            numberOfLines={1}
          >
            {endDate ? formatDateLong(endDate, config.language) : labels.repeat_no_end}
          </Text>
          <Ionicons name={ICONS.calendar} size={ICON_SIZES.control} color={c.primary} />
        </TouchableOpacity>
        <ClearButton visible={!!endDate} onPress={onClearEndDate} accessibilityLabel={labels.repeat_no_end} />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  label: {
    fontWeight: FONT_WEIGHTS.medium,
  },
  endRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    marginTop: SPACING.sm,
  },
  endField: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    borderWidth: BORDER_WIDTH.hairline,
    borderRadius: BUTTON_BORDER_RADIUS,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.smMid,
  },
  endText: {
    flex: 1,
    fontWeight: FONT_WEIGHTS.medium,
  },
});
