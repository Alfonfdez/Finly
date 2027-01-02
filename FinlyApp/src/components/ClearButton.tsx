import { TouchableOpacity, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { ICONS, ICON_SIZES } from '../constants/icons';
import { HIT_SLOP_LARGE } from './componentStyles';

interface Props {
  onPress: () => void;
  accessibilityLabel: string;
  /** When false the button reserves the same space but is inert and invisible (keeps layout stable). */
  visible?: boolean;
  /** Glyph and visual box size; hitSlop keeps the touch target comfortable without affecting layout. */
  size?: number;
  style?: StyleProp<ViewStyle>;
}

/** Standard inline "clear a value" affordance: a filled circle-x on the right of a field/input. */
export default function ClearButton({
  onPress,
  accessibilityLabel,
  visible = true,
  size = ICON_SIZES.control,
  style,
}: Props) {
  const { activeColors: c } = useConfig();

  return (
    <TouchableOpacity
      style={[styles.button, { width: size, height: size }, style]}
      onPress={onPress}
      disabled={!visible}
      hitSlop={HIT_SLOP_LARGE}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityElementsHidden={!visible}
      importantForAccessibility={visible ? 'auto' : 'no-hide-descendants'}
    >
      <Ionicons
        name={ICONS.clearCircle}
        size={size}
        color={c.textSecondary}
        style={visible ? undefined : styles.hidden}
      />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  hidden: {
    opacity: 0,
  },
});
