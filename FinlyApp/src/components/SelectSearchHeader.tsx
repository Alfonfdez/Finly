import { View, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { HEADER_BUTTONS } from './componentStyles';
import SelectToggleButton from './SelectToggleButton';
import { t } from '../i18n';
import { ICONS, ICON_SIZES } from '../constants/icons';

interface Props {
  select: {
    selectMode: boolean;
    searchActive: boolean;
    toggleSelectMode: () => void;
    toggleSearch: () => void;
  };
}

export default function SelectSearchHeader({ select }: Props) {
  const { selectMode, searchActive, toggleSelectMode, toggleSearch } = select;
  const { activeColors: c } = useConfig();
  const labels = t();

  return (
    <View style={HEADER_BUTTONS}>
      <SelectToggleButton active={selectMode} onToggle={toggleSelectMode} color={c.primary} />
      <TouchableOpacity
        onPress={toggleSearch}
        style={HEADER_BUTTONS}
        accessibilityRole="button"
        accessibilityLabel={searchActive ? labels.a11y_close_search : labels.a11y_search}
      >
        <Ionicons name={searchActive ? ICONS.closeOutline : ICONS.search} size={ICON_SIZES.header} color={c.text} />
      </TouchableOpacity>
    </View>
  );
}
