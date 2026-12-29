import { TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { ICONS, ICON_SIZES } from '../constants/icons';
import { TOUCH_TARGET_STYLE, HIT_SLOP_MEDIUM } from './componentStyles';

interface Props {
  onPress: () => void;
  accessibilityLabel: string;
}

/** Standard close affordance for a modal/overlay header: a line x with a comfortable hit target. */
export default function HeaderCloseButton({ onPress, accessibilityLabel }: Props) {
  const { activeColors: c } = useConfig();

  return (
    <TouchableOpacity
      style={[styles.button, TOUCH_TARGET_STYLE]}
      onPress={onPress}
      hitSlop={HIT_SLOP_MEDIUM}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
    >
      <Ionicons name={ICONS.close} size={ICON_SIZES.large} color={c.text} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    width: ICON_SIZES.large,
    height: ICON_SIZES.large,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
