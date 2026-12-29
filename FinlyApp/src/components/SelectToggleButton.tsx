import { TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { t } from '../i18n';
import { ICONS, ICON_SIZES } from '../constants/icons';
import { TOUCH_TARGET_STYLE, HIT_SLOP } from './componentStyles';

interface Props {
  active: boolean;
  onToggle: () => void;
  color?: string;
}

export default function SelectToggleButton({ active, onToggle, color }: Props) {
  const labels = t();
  return (
    <TouchableOpacity style={TOUCH_TARGET_STYLE} onPress={onToggle} hitSlop={HIT_SLOP} accessibilityRole="button" accessibilityLabel={active ? labels.a11y_exit_select_mode : labels.a11y_select_mode}>
      <Ionicons
        name={active ? ICONS.closeOutline : ICONS.checkboxOutline}
        size={ICON_SIZES.header}
        color={color}
      />
    </TouchableOpacity>
  );
}
