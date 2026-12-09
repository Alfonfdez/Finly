import { memo } from 'react';
import { TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, DrawerActions } from '@react-navigation/native';
import { useConfig } from '../context/ConfigContext';
import type { StyleProp, ViewStyle } from 'react-native';
import { SPACING } from '../constants/spacing';
import { ICONS } from '../constants/icons';
import { TOUCH_TARGET_STYLE } from './componentStyles';

interface Props {
  size?: number;
  accessibilityLabel?: string;
  hitSlop?: { top?: number; bottom?: number; left?: number; right?: number };
  style?: StyleProp<ViewStyle>;
}

export default memo(function DrawerMenuButton({ size = 24, accessibilityLabel, hitSlop, style }: Props) {
  const navigation = useNavigation();
  const { activeColors: c } = useConfig();

  return (
    <TouchableOpacity
      onPress={() => navigation.dispatch(DrawerActions.openDrawer())}
      style={[styles.button, TOUCH_TARGET_STYLE, style]}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      hitSlop={hitSlop}
    >
      <Ionicons name={ICONS.menu} size={size} color={c.text} />
    </TouchableOpacity>
  );
});

const styles = StyleSheet.create({
  button: {
    marginLeft: SPACING.sm,
    padding: SPACING.xs,
  },
});
