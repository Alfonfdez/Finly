import { TouchableOpacity, Text, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { ariaStateFrom } from '../../utils/accessibility';
import { FONT_SIZES } from '../../constants/fontSizes';
import { ICONS, ICON_SIZES } from '../../constants/icons';
import { FONT_WEIGHTS } from '../../constants/fontWeights';
import { SPACING } from '../../constants/spacing';

interface Props {
  checked: boolean;
  onToggle: () => void;
  label: string;
  style?: StyleProp<ViewStyle>;
}

export default function CheckboxRow({ checked, onToggle, label, style }: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  return (
    <TouchableOpacity
      style={[styles.row, style]}
      onPress={onToggle}
      accessibilityRole="checkbox"
      accessibilityLabel={label}
      accessibilityState={{ checked }}
      {...ariaStateFrom({ checked })}
    >
      <Ionicons
        name={checked ? ICONS.checkbox : ICONS.squareOutline}
        size={ICON_SIZES.header}
        color={checked ? c.primary : c.textSecondary}
      />
      <Text style={[styles.label, { color: c.text, fontSize: fs(FONT_SIZES.body) }]}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: SPACING.smMid, paddingVertical: SPACING.xsMid },
  label: { fontWeight: FONT_WEIGHTS.medium, flexShrink: 1 },
});
