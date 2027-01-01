import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { t } from '../i18n';
import { useFontSize } from '../hooks/useFontSize';
import { ariaPressed } from '../utils/accessibility';
import { TOUCH_TARGET_STYLE, HIT_SLOP } from './componentStyles';
import { SORT_DIRECTIONS, type SortDirection, type IconName } from '../constants/types';
import { ICONS, ICON_SIZES } from '../constants/icons';
import { FONT_SIZES } from '../constants/fontSizes';
import { SPACING } from '../constants/spacing';
import { FONT_WEIGHTS } from '../constants/fontWeights';
import type { SortField } from '../utils/sortFields';

interface Props<T extends string> {
  fields: SortField<T>[];
  sortBy: T;
  direction: SortDirection;
  onToggleSort: (field: T) => void;
  onToggleDirection: () => void;
}

export default function SortToggle<T extends string>({
  fields, sortBy, direction, onToggleSort, onToggleDirection,
}: Props<T>) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = t();

  const arrowIcon: IconName = direction === SORT_DIRECTIONS.desc ? ICONS.arrowDown : ICONS.arrowUp;

  return (
    <View style={styles.container}>
      {fields.map((field) => {
        const active = field.key === sortBy;
        return (
          <View key={field.key} style={styles.option}>
            <TouchableOpacity
              onPress={() => onToggleSort(field.key)}
              style={styles.fieldButton}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              {...ariaPressed(active)}
              accessibilityLabel={field.label}
            >
              <Text style={[
                styles.label,
                { color: active ? c.primary : c.textSecondary, fontSize: fs(FONT_SIZES.compact) },
              ]}>
                {field.label}
              </Text>
            </TouchableOpacity>
            {active && (
              <TouchableOpacity
                onPress={onToggleDirection}
                hitSlop={HIT_SLOP}
                style={TOUCH_TARGET_STYLE}
                accessibilityRole="button"
                accessibilityLabel={direction === SORT_DIRECTIONS.desc ? labels.a11y_sort_ascending : labels.a11y_sort_descending}
              >
                <Ionicons name={arrowIcon} size={ICON_SIZES.inline} color={c.primary} />
              </TouchableOpacity>
            )}
          </View>
        );
      })}
    </View>
  );
}

const FIELD_MIN_HEIGHT = 24;

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  label: {
    fontWeight: FONT_WEIGHTS.semibold,
  },
  fieldButton: {
    minHeight: FIELD_MIN_HEIGHT,
    justifyContent: 'center',
  },
});
