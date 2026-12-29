import { TouchableOpacity, Text, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { settingsStyles } from './settingsStyles';
import type { IconName } from '../../constants/types';
import { ICONS, ICON_SIZES } from '../../constants/icons';
import { FONT_SIZES } from '../../constants/fontSizes';
import { SPACING } from '../../constants/spacing';
import { FONT_WEIGHTS } from '../../constants/fontWeights';

interface Props {
  label: string;
  description?: string;
  onPress: () => void;
  icon?: IconName;
  iconColor?: string;
  labelColor?: string;
  showChevron?: boolean;
  right?: ReactNode;
  style?: StyleProp<ViewStyle>;
}

export default function SettingsRow({
  label,
  description,
  onPress,
  icon,
  iconColor,
  labelColor,
  showChevron = true,
  right,
  style,
}: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  return (
    <TouchableOpacity
      style={[settingsStyles.card, styles.row, { backgroundColor: c.surface }, style]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={description ? `${label}. ${description}` : label}
    >
      {icon && <Ionicons name={icon} size={ICON_SIZES.header} color={iconColor ?? c.primary} />}
      <View style={styles.text}>
        <Text style={[styles.label, { color: labelColor ?? c.text, fontSize: fs(FONT_SIZES.label) }]}>{label}</Text>
        {description ? (
          <Text style={[styles.description, { color: c.textSecondary, fontSize: fs(FONT_SIZES.small) }]}>{description}</Text>
        ) : null}
      </View>
      {right}
      {showChevron && <Ionicons name={ICONS.chevronForwardOutline} size={ICON_SIZES.control} color={c.textSecondary} />}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
    gap: SPACING.md,
  },
  text: {
    flex: 1,
    gap: SPACING.xxs,
  },
  label: {
    fontWeight: FONT_WEIGHTS.semibold,
  },
  description: {
    fontWeight: FONT_WEIGHTS.regular,
  },
});
