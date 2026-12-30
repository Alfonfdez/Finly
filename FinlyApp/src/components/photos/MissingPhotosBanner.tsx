import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { t } from '../../i18n';
import { ICONS, ICON_SIZES } from '../../constants/icons';
import { ALPHA_BORDER, ALPHA_SUBTLE } from '../../constants/alpha';
import { FONT_SIZES } from '../../constants/fontSizes';
import { SPACING } from '../../constants/spacing';
import { FONT_WEIGHTS } from '../../constants/fontWeights';
import { withAlpha } from '../../utils/color';
import { BORDER_WIDTH, CONTROL_BORDER_RADIUS } from '../componentStyles';

interface Props {
  missingCount: number;
  missingOnly: boolean;
  onToggleFilter: () => void;
  onRemove: () => void;
}

/** Missing-reference summary: filter toggle and Remove missing action. */
export default function MissingPhotosBanner({
  missingCount,
  missingOnly,
  onToggleFilter,
  onRemove,
}: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = t();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: withAlpha(c.warning, ALPHA_SUBTLE),
          borderColor: withAlpha(c.warning, ALPHA_BORDER),
        },
      ]}
    >
      <View style={styles.header}>
        <Ionicons name={ICONS.warning} size={ICON_SIZES.control} color={c.warning} />
        <Text style={[styles.title, { color: c.text, fontSize: fs(FONT_SIZES.label) }]}>
          {labels.photos_missing_count(missingCount)}
        </Text>
      </View>
      <View style={styles.actions}>
        <TouchableOpacity
          style={[styles.action, { borderColor: c.border, backgroundColor: c.surface }]}
          onPress={onToggleFilter}
          accessibilityRole="button"
        >
          <Text style={[styles.actionText, { color: c.primary, fontSize: fs(FONT_SIZES.compact) }]}>
            {missingOnly ? labels.photos_show_all : labels.photos_show_missing}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.action, { borderColor: withAlpha(c.red, ALPHA_BORDER), backgroundColor: c.surface }]}
          onPress={onRemove}
          accessibilityRole="button"
        >
          <Text style={[styles.actionText, { color: c.red, fontSize: fs(FONT_SIZES.compact) }]}>
            {labels.photos_remove_missing}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: BORDER_WIDTH.hairline,
    borderRadius: CONTROL_BORDER_RADIUS,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
    gap: SPACING.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  title: {
    fontWeight: FONT_WEIGHTS.semibold,
    flexShrink: 1,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  action: {
    borderWidth: BORDER_WIDTH.hairline,
    borderRadius: CONTROL_BORDER_RADIUS,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
  },
  actionText: {
    fontWeight: FONT_WEIGHTS.semibold,
  },
});
