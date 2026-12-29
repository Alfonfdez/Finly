import { View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { StyleProp, ViewStyle } from 'react-native';
import { BADGE_SHAPES, type BadgeShape, type IconName } from '../constants/types';
import { withAlpha } from '../utils/color';
import { ALPHA_BADGE } from '../constants/alpha';

interface Props {
  icon: string;
  color: string;
  shape: BadgeShape;
  size: number;
  iconSize: number;
  roundedRadius?: number;
  backgroundAlpha?: number;
  style?: StyleProp<ViewStyle>;
}

function iconRadius(
  size: number,
  shape: BadgeShape,
  roundedRadius = Math.max(4, Math.round(size / 4)),
): number {
  return shape === BADGE_SHAPES.circle ? size / 2 : roundedRadius;
}

export default function IconBadge({
  icon,
  color,
  shape,
  size,
  iconSize,
  roundedRadius,
  backgroundAlpha = ALPHA_BADGE,
  style,
}: Props) {
  return (
    <View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      aria-hidden
      style={[
        styles.badge,
        style,
        {
          width: size,
          height: size,
          backgroundColor: withAlpha(color, backgroundAlpha),
          borderRadius: iconRadius(size, shape, roundedRadius),
        },
      ]}
    >
      <Ionicons name={icon as IconName} size={iconSize} color={color} />
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
