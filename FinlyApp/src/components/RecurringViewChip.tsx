import { useState } from 'react';
import { Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { t } from '../i18n';
import { RECURRING_VIEWS, type RecurringView } from '../constants/types';
import { ICONS, ICON_SIZES } from '../constants/icons';
import OptionPickerModal from './OptionPickerModal';
import { CHIP_BORDER_RADIUS } from './componentStyles';
import { FONT_SIZES } from '../constants/fontSizes';
import { SPACING } from '../constants/spacing';
import { FONT_WEIGHTS } from '../constants/fontWeights';
import { CHIP_TEXT_COMPACT_MAX_WIDTH } from '../constants/layout';

interface Props {
  value: RecurringView;
  onChange: (value: RecurringView) => void;
}

export default function RecurringViewChip({ value, onChange }: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = t();
  const [visible, setVisible] = useState(false);

  const options = [
    { label: labels.transactions_view_all, value: RECURRING_VIEWS.all },
    { label: labels.transactions_view_one_time, value: RECURRING_VIEWS.oneTime },
    { label: labels.transactions_view_recurring, value: RECURRING_VIEWS.recurring },
  ];
  const currentLabel = options.find(op => op.value === value)?.label ?? labels.transactions_view_all;

  return (
    <>
      <TouchableOpacity
        style={[styles.chip, { backgroundColor: c.surface }]}
        onPress={() => setVisible(true)}
        accessibilityRole="button"
        accessibilityLabel={currentLabel}
      >
        <Ionicons name={ICONS.repeat} size={ICON_SIZES.inline} color={c.primary} />
        <Text style={[styles.chipText, { color: c.text, fontSize: fs(FONT_SIZES.compact) }]} numberOfLines={1}>
          {currentLabel}
        </Text>
        <Ionicons name={ICONS.chevronDown} size={ICON_SIZES.inline} color={c.textSecondary} />
      </TouchableOpacity>

      <OptionPickerModal
        visible={visible}
        title={labels.recurring_chip}
        icon={ICONS.repeat}
        options={options}
        selected={value}
        onSelect={onChange}
        onClose={() => setVisible(false)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xsMid,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xsMid,
    borderRadius: CHIP_BORDER_RADIUS,
  },
  chipText: {
    fontWeight: FONT_WEIGHTS.medium,
    maxWidth: CHIP_TEXT_COMPACT_MAX_WIDTH,
  },
});
