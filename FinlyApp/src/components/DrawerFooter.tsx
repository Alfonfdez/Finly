import { Text, StyleSheet } from 'react-native';
import Constants from 'expo-constants';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { FONT_SIZES } from '../constants/fontSizes';
import { SPACING } from '../constants/spacing';

/**
 * Version footer of the drawer.
 *
 * It is the last element of the drawer content and sits outside its scroll
 * view, so it adds the bottom safe-area inset itself: on gesture-navigation
 * devices the system bar would otherwise cover the version.
 */
export default function DrawerFooter() {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const insets = useSafeAreaInsets();
  return (
    <Text
      style={[
        styles.version,
        {
          color: c.textSecondary,
          fontSize: fs(FONT_SIZES.tiny),
          paddingBottom: insets.bottom + SPACING.md,
        },
      ]}
    >
      v{Constants.expoConfig?.version}
    </Text>
  );
}

const styles = StyleSheet.create({
  version: {
    textAlign: 'right',
    paddingTop: SPACING.md,
    paddingRight: SPACING.lg,
  },
});
