import { Text, View, TouchableOpacity, Switch, StyleSheet } from 'react-native';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { switchColors } from '../componentStyles';
import { ariaStateFrom } from '../../utils/accessibility';
import { FONT_SIZES } from '../../constants/fontSizes';
import { SPACING } from '../../constants/spacing';
import { FONT_WEIGHTS } from '../../constants/fontWeights';

interface Props {
  checked: boolean;
  onToggle: () => void;
  label: string;
}

export default function ToggleRow({ checked, onToggle, label }: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  return (
    <TouchableOpacity
      style={styles.row}
      onPress={onToggle}
      activeOpacity={0.8}
      accessibilityRole="switch"
      accessibilityState={{ checked }}
      {...ariaStateFrom({ checked })}
      accessibilityLabel={label}
    >
      <Text style={[styles.label, { color: c.text, fontSize: fs(FONT_SIZES.body) }]}>{label}</Text>
      <View style={styles.switchTouchArea}>
        <Switch
          value={checked}
          onValueChange={onToggle}
          accessible={false}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          aria-hidden
          {...switchColors(c)}
        />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  label: { fontWeight: FONT_WEIGHTS.medium, flex: 1, paddingRight: SPACING.md },
  switchTouchArea: { pointerEvents: 'none' },
});
