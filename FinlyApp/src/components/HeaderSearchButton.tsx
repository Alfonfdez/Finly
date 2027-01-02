import { TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { HEADER_BUTTONS, TOUCH_TARGET_STYLE, HIT_SLOP } from './componentStyles';
import { ICONS, ICON_SIZES } from '../constants/icons';
import { t } from '../i18n';

interface Props {
  active: boolean;
  onPress: () => void;
}

export default function HeaderSearchButton({ active, onPress }: Props) {
  const { activeColors: c } = useConfig();
  const labels = t();

  return (
    <TouchableOpacity
      onPress={onPress}
      hitSlop={HIT_SLOP}
      style={[HEADER_BUTTONS, TOUCH_TARGET_STYLE]}
      accessibilityRole="button"
      accessibilityLabel={active ? labels.a11y_close_search : labels.a11y_search}
    >
      <Ionicons name={active ? ICONS.closeOutline : ICONS.search} size={ICON_SIZES.header} color={c.text} />
    </TouchableOpacity>
  );
}
