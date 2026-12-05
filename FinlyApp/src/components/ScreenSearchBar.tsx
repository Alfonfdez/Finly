import { View, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import SearchBar from './SearchBar';
import { SPACING } from '../constants/spacing';

interface Props {
  visible: boolean;
  placeholder: string;
  value: string;
  onChangeText: (text: string) => void;
  onClose: () => void;
  autoFocus?: boolean;
  style?: StyleProp<ViewStyle>;
}

export default function ScreenSearchBar({
  visible, placeholder, value, onChangeText, onClose, autoFocus = true, style,
}: Props) {
  if (!visible) return null;

  return (
    <View style={[styles.wrap, style]}>
      <SearchBar
        placeholder={placeholder}
        value={value}
        onChangeText={onChangeText}
        onClose={onClose}
        autoFocus={autoFocus}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
  },
});
