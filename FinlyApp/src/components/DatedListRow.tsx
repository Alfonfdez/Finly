import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { ICONS, ICON_SIZES } from '../constants/icons';
import DateIcon from './DateIcon';
import ListItemRow from './ListItemRow';
import SelectionCheckbox from './SelectionCheckbox';
import { FONT_SIZES } from '../constants/fontSizes';
import { SPACING } from '../constants/spacing';

interface Props {
  title: string;
  subtitle: string;
  dateLabel: string;
  accessibilityLabel: string;
  selected: boolean;
  selectMode: boolean;
  titleLines?: number;
  onPress: () => void;
}

/** List row with a title, subtitle and dated meta line (Tags / Comments lists). */
export default function DatedListRow({
  title,
  subtitle,
  dateLabel,
  accessibilityLabel,
  selected,
  selectMode,
  titleLines,
  onPress,
}: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();

  return (
    <ListItemRow
      title={title}
      titleSize={FONT_SIZES.label}
      titleLines={titleLines}
      subtitle={subtitle}
      middle={(
        <View style={styles.dateRow}>
          <DateIcon kind="time" size={ICON_SIZES.mark} />
          <Text style={[styles.dateText, { color: c.textSecondary, fontSize: fs(FONT_SIZES.small) }]}>
            {dateLabel}
          </Text>
        </View>
      )}
      leading={selectMode ? <SelectionCheckbox selected={selected} /> : undefined}
      right={!selectMode ? <Ionicons name={ICONS.chevronForward} size={ICON_SIZES.action} color={c.textSecondary} /> : undefined}
      divider
      accessibilityRole={selectMode ? 'checkbox' : undefined}
      accessibilityState={selectMode ? { checked: selected } : undefined}
      accessibilityLabel={accessibilityLabel}
      style={[styles.row, { backgroundColor: c.surface }]}
      onPress={onPress}
    />
  );
}

const styles = StyleSheet.create({
  row: {
    padding: SPACING.mdMid,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    marginTop: SPACING.xxs,
  },
  dateText: {
    flexShrink: 1,
  },
});
