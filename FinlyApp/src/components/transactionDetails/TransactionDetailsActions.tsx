import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { t } from '../../i18n';
import { ICONS, ICON_SIZES } from '../../constants/icons';
import DateIcon from '../DateIcon';
import { BUTTON_BORDER_RADIUS, BORDER_WIDTH } from '../componentStyles';
import { FONT_SIZES } from '../../constants/fontSizes';
import { SPACING } from '../../constants/spacing';
import { FONT_WEIGHTS } from '../../constants/fontWeights';

interface Props {
  createdDate: string | null;
  updatedDate: string | null;
  onDeletePress: () => void;
  onEditPress: () => void;
}

export default function TransactionDetailsActions({
  createdDate,
  updatedDate,
  onDeletePress,
  onEditPress,
}: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = t();

  return (
    <>
      <View style={styles.actionSection}>
        <TouchableOpacity
          style={[styles.actionButton, { borderColor: c.red }]}
          onPress={onDeletePress}
          accessibilityRole="button"
          accessibilityLabel={labels.details_delete}
        >
          <Ionicons name={ICONS.trash} size={ICON_SIZES.action} color={c.red} />
          <Text style={[styles.actionButtonText, { color: c.red, fontSize: fs(FONT_SIZES.label) }]}>
            {labels.details_delete}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, { borderColor: c.primary }]}
          onPress={onEditPress}
          accessibilityRole="button"
          accessibilityLabel={labels.details_edit}
        >
          <Ionicons name={ICONS.edit} size={ICON_SIZES.action} color={c.primary} />
          <Text style={[styles.actionButtonText, { color: c.primary, fontSize: fs(FONT_SIZES.label) }]}>
            {labels.details_edit}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.timestamps}>
        {createdDate && (
          <View style={styles.timestampRow}>
            <DateIcon kind="time" size={ICON_SIZES.meta} />
            <Text style={[styles.timestampText, { color: c.textSecondary, fontSize: fs(FONT_SIZES.tiny) }]}>
              {createdDate}
            </Text>
          </View>
        )}
        {updatedDate && (
          <View style={styles.timestampRow}>
            <DateIcon kind="updated" size={ICON_SIZES.meta} />
            <Text style={[styles.timestampText, { color: c.textSecondary, fontSize: fs(FONT_SIZES.tiny) }]}>
              {updatedDate}
            </Text>
          </View>
        )}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  actionSection: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginHorizontal: SPACING.lg,
    marginTop: SPACING.xxl,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    paddingVertical: SPACING.mdMid,
    borderRadius: BUTTON_BORDER_RADIUS,
    borderWidth: BORDER_WIDTH.hairline,
  },
  actionButtonText: { fontWeight: FONT_WEIGHTS.semibold },
  timestamps: {
    marginHorizontal: SPACING.lg,
    marginTop: SPACING.xxl,
    gap: SPACING.xxs,
  },
  timestampRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  timestampText: {
    flexShrink: 1,
  },
});
