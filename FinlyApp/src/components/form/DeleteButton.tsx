import { Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { StyleProp, ViewStyle } from 'react-native';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { ariaStateFrom } from '../../utils/accessibility';
import { BUTTON_BORDER_RADIUS, DISABLED_CONTROL_OPACITY, BORDER_WIDTH } from '../componentStyles';
import { TEST_IDS } from '../../constants/testIds';
import { ICONS } from '../../constants/icons';
import { SPACING } from '../../constants/spacing';
import { FONT_WEIGHTS } from '../../constants/fontWeights';

interface Props {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  iconSize?: number;
  textSize?: number;
  style?: StyleProp<ViewStyle>;
}

export default function DeleteButton({
  label,
  onPress,
  disabled = false,
  iconSize = 18,
  textSize = 15,
  style,
}: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();

  const color = disabled ? c.textSecondary : c.red;

  return (
    <TouchableOpacity
      testID={TEST_IDS.formDelete}
      style={[
        styles.button,
        { borderColor: disabled ? c.border : c.red, opacity: disabled ? DISABLED_CONTROL_OPACITY : 1 },
        style,
      ]}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      {...ariaStateFrom({ disabled })}
    >
      <Ionicons name={ICONS.trash} size={iconSize} color={color} />
      <Text style={[styles.text, { color, fontSize: fs(textSize) }]}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    borderWidth: BORDER_WIDTH.hairline,
    borderRadius: BUTTON_BORDER_RADIUS,
    paddingVertical: SPACING.mdMid,
  },
  text: { fontWeight: FONT_WEIGHTS.semibold },
});
