import { Text, TouchableOpacity, StyleSheet, View } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { useStackedLayout } from '../hooks/useStackedLayout';
import { DISABLED_CONTROL_OPACITY, BORDER_WIDTH, STACKED_COLUMN, STACKED_CONTROL } from './componentStyles';
import { ariaStateFrom } from '../utils/accessibility';
import SelectionCheckbox from './SelectionCheckbox';
import { FONT_SIZES } from '../constants/fontSizes';
import { SPACING } from '../constants/spacing';
import { FONT_WEIGHTS } from '../constants/fontWeights';

interface Props {
  allSelected: boolean;
  countLabel: string;
  selectAllLabel: string;
  deselectAllLabel: string;
  disabled?: boolean;
  onToggle: () => void;
}

export default function SelectAllRow({
  allSelected,
  countLabel,
  selectAllLabel,
  deselectAllLabel,
  disabled = false,
  onToggle,
}: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const stacked = useStackedLayout();

  return (
    <TouchableOpacity
      style={[styles.row, { borderBottomColor: c.border, opacity: disabled ? DISABLED_CONTROL_OPACITY : 1 }]}
      onPress={onToggle}
      disabled={disabled}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: allSelected, disabled }}
      {...ariaStateFrom({ checked: allSelected, disabled })}
    >
      <SelectionCheckbox selected={allSelected} />
      <View style={[styles.content, stacked && styles.contentStacked]}>
        <Text
          style={[
            styles.label,
            stacked && styles.labelStacked,
            { color: c.text, fontSize: fs(FONT_SIZES.label) },
          ]}
          numberOfLines={stacked ? 2 : 1}
        >
          {allSelected ? deselectAllLabel : selectAllLabel}
        </Text>
        <Text style={[styles.count, { color: c.textSecondary, fontSize: fs(FONT_SIZES.compact) }]}>
          {countLabel}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    borderBottomWidth: BORDER_WIDTH.hairline,
  },
  content: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  contentStacked: {
    ...STACKED_COLUMN,
    gap: SPACING.xs,
  },
  label: {
    flex: 1,
    fontWeight: FONT_WEIGHTS.semibold,
  },
  labelStacked: {
    ...STACKED_CONTROL,
  },
  count: {
    fontWeight: FONT_WEIGHTS.medium,
  },
});
