import { View, TextInput, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { useSearchClear } from '../hooks/useSearchClear';
import { t } from '../i18n';
import { ICONS, ICON_SIZES } from '../constants/icons';
import { BUTTON_BORDER_RADIUS, BORDER_WIDTH } from './componentStyles';
import ClearButton from './ClearButton';
import { FONT_SIZES } from '../constants/fontSizes';
import { SPACING } from '../constants/spacing';

interface Props {
  placeholder: string;
  value: string;
  onChangeText: (text: string) => void;
  autoFocus?: boolean;
}

export default function SearchBar({ placeholder, value, onChangeText, autoFocus = false }: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = t();
  const { inputRef, handleClear } = useSearchClear(onChangeText);

  return (
    <View style={[styles.container, { backgroundColor: c.surface, borderColor: c.border }]}>
      <Ionicons name={ICONS.search} size={ICON_SIZES.control} color={c.textSecondary} style={styles.icon} />
      <TextInput
        ref={inputRef}
        style={[styles.input, { color: c.text, fontSize: fs(FONT_SIZES.label) }]}
        placeholder={placeholder}
        placeholderTextColor={c.textSecondary}
        value={value}
        onChangeText={onChangeText}
        autoFocus={autoFocus}
        accessibilityLabel={placeholder}
      />
      {value.length > 0 ? (
        <ClearButton
          onPress={handleClear}
          accessibilityLabel={labels.a11y_clear_search}
          style={styles.clearButton}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: BORDER_WIDTH.hairline,
    borderRadius: BUTTON_BORDER_RADIUS,
    paddingHorizontal: SPACING.md,
    marginBottom: SPACING.lg,
  },
  icon: {
    marginRight: SPACING.sm,
  },
  input: {
    flex: 1,
    paddingVertical: SPACING.smMid,
  },
  clearButton: {
    marginLeft: SPACING.sm,
  },
});
