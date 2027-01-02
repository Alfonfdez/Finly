import { StyleSheet, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { useSearchClear } from '../../hooks/useSearchClear';
import { t } from '../../i18n';
import ClearButton from '../ClearButton';
import { BUTTON_BORDER_RADIUS, BORDER_WIDTH } from '../componentStyles';
import { ICONS, ICON_SIZES } from '../../constants/icons';
import { FONT_SIZES } from '../../constants/fontSizes';
import { SPACING } from '../../constants/spacing';

interface Props {
  value: string;
  onChangeText: (text: string) => void;
}

/** Compact search box shown at the top of the shared option picker when searchable. */
export default function OptionPickerSearchField({ value, onChangeText }: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = t();
  const { inputRef, handleClear } = useSearchClear(onChangeText);

  return (
    <View style={[styles.search, { borderColor: c.border, backgroundColor: c.surface }]}>
      <Ionicons name={ICONS.searchFilled} size={ICON_SIZES.body} color={c.textSecondary} />
      <TextInput
        ref={inputRef}
        value={value}
        onChangeText={onChangeText}
        placeholder={labels.settings_picker_search}
        placeholderTextColor={c.textSecondary}
        style={[styles.searchInput, { color: c.text, fontSize: fs(FONT_SIZES.label) }]}
        accessibilityLabel={labels.settings_picker_search}
        autoCorrect={false}
      />
      {value.length > 0 ? (
        <ClearButton
          onPress={handleClear}
          accessibilityLabel={labels.a11y_clear_search}
          size={ICON_SIZES.action}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    borderWidth: BORDER_WIDTH.hairline,
    borderRadius: BUTTON_BORDER_RADIUS,
    paddingHorizontal: SPACING.smMid,
    paddingVertical: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  searchInput: {
    flex: 1,
    padding: 0,
  },
});
