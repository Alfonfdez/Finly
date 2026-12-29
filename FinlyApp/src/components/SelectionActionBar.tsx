import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { ICONS, ICON_SIZES } from '../constants/icons';
import { ariaStateFrom } from '../utils/accessibility';
import { BUTTON_BORDER_RADIUS, DISABLED_CONTROL_OPACITY, BORDER_WIDTH } from './componentStyles';
import { FONT_SIZES } from '../constants/fontSizes';
import { SPACING } from '../constants/spacing';
import { FONT_WEIGHTS } from '../constants/fontWeights';

interface Props {
  selectedCount: number;
  deleteLabel: string;
  cancelLabel: string;
  onDelete: () => void;
  onCancel: () => void;
}

export default function SelectionActionBar({
  selectedCount,
  deleteLabel,
  cancelLabel,
  onDelete,
  onCancel,
}: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const disabled = selectedCount === 0;

  return (
    <View style={[styles.bar, { backgroundColor: c.background, borderTopColor: c.border }]}>
      <TouchableOpacity
        onPress={onCancel}
        style={[styles.cancelButton, { borderColor: c.border }]}
        accessibilityRole="button"
      >
        <Text style={[styles.cancelText, { color: c.text, fontSize: fs(FONT_SIZES.label) }]}>{cancelLabel}</Text>
      </TouchableOpacity>
      <TouchableOpacity
        onPress={onDelete}
        disabled={disabled}
        style={[styles.deleteButton, { borderColor: disabled ? c.border : c.red, opacity: disabled ? DISABLED_CONTROL_OPACITY : 1 }]}
        accessibilityRole="button"
        accessibilityState={{ disabled }}
        {...ariaStateFrom({ disabled })}
      >
        <Ionicons name={ICONS.trash} size={ICON_SIZES.action} color={disabled ? c.textSecondary : c.red} />
        <Text style={[styles.deleteText, { color: disabled ? c.textSecondary : c.red, fontSize: fs(FONT_SIZES.label) }]}>
          {deleteLabel}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.md,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.lg,
    borderTopWidth: BORDER_WIDTH.hairline,
  },
  cancelButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: BORDER_WIDTH.hairline,
    borderRadius: BUTTON_BORDER_RADIUS,
    paddingVertical: SPACING.mdMid,
  },
  cancelText: {
    fontWeight: FONT_WEIGHTS.semibold,
  },
  deleteButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    borderWidth: BORDER_WIDTH.hairline,
    borderRadius: BUTTON_BORDER_RADIUS,
    paddingVertical: SPACING.mdMid,
  },
  deleteText: {
    fontWeight: FONT_WEIGHTS.semibold,
  },
});
