import { TouchableOpacity, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { ICONS, ICON_SIZES } from '../constants/icons';
import { TOUCH_TARGET_STYLE, HIT_SLOP } from './componentStyles';

interface Props {
  onPress: () => void;
  accessibilityLabel: string;
  /** When false the button reserves the same space but is inert and invisible (keeps layout stable). */
  visible?: boolean;
  style?: StyleProp<ViewStyle>;
}

/** Standard inline "clear a value" affordance: a filled circle-x on the right of a field/input. */
export default function ClearButton({ onPress, accessibilityLabel, visible = true, style }: Props) {
  const { activeColors: c } = useConfig();

  return (
    <TouchableOpacity
      style={[styles.button, TOUCH_TARGET_STYLE, style]}
      onPress={onPress}
      disabled={!visible}
      hitSlop={HIT_SLOP}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityElementsHidden={!visible}
      importantForAccessibility={visible ? 'auto' : 'no-hide-descendants'}
    >
      <Ionicons
        name={ICONS.clearCircle}
        size={ICON_SIZES.control}
        color={c.textSecondary}
        style={visible ? undefined : styles.hidden}
      />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    width: ICON_SIZES.control,
    height: ICON_SIZES.control,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hidden: {
    opacity: 0,
  },
});
