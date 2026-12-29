import { TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { t } from '../i18n';
import { ICONS, ICON_SIZES } from '../constants/icons';
import { TOUCH_TARGET_STYLE, HIT_SLOP } from './componentStyles';

interface Props {
  isHidden: boolean;
  onToggle: () => void;
  color?: string;
}

export default function EyeToggle({ isHidden, onToggle, color }: Props) {
  const labels = t();
  return (
    <TouchableOpacity style={TOUCH_TARGET_STYLE} onPress={onToggle} hitSlop={HIT_SLOP} accessibilityRole="button" accessibilityLabel={isHidden ? labels.a11y_show_balances : labels.a11y_hide_balances}>
      <Ionicons
        name={isHidden ? ICONS.eye : ICONS.eyeOff}
        size={ICON_SIZES.action}
        color={color}
      />
    </TouchableOpacity>
  );
}
