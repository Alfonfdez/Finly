import { memo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { StyleProp, ViewStyle } from 'react-native';
import type { BadgeShape } from '../constants/types';
import { BADGE_SHAPES } from '../constants/types';
import { ICONS, ICON_SIZES } from '../constants/icons';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { ariaPressed } from '../utils/accessibility';
import { withAlpha } from '../utils/color';
import { TRANSPARENT } from '../constants/themes';
import IconBadge from './IconBadge';
import { PILL_RADIUS, CONTROL_BORDER_RADIUS, BORDER_WIDTH } from './componentStyles';
import { FONT_SIZES } from '../constants/fontSizes';
import { SPACING } from '../constants/spacing';
import { FONT_WEIGHTS } from '../constants/fontWeights';

interface Props {
  icon: string;
  color: string;
  shape: BadgeShape;
  label: string;
  selected?: boolean;
  checkmark?: boolean;
  /** Lifetime usage shown as a small badge over the icon (Categories screen). */
  count?: number;
  dashed?: boolean;
  onPress: () => void;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}

function CategoryTile({
  icon,
  color,
  shape,
  label,
  selected = false,
  checkmark = false,
  count,
  dashed = false,
  onPress,
  accessibilityLabel,
  style,
}: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const round = shape === BADGE_SHAPES.circle;

  return (
    <TouchableOpacity
      style={[
        styles.item,
        style,
        { borderRadius: round ? PILL_RADIUS : 12 },
        dashed
          ? [styles.dashedItem, { borderColor: c.border }]
          : {
            backgroundColor: selected ? withAlpha(color, 20) : c.surface,
            ...(selected && { borderWidth: BORDER_WIDTH.thick, borderColor: color }),
          },
      ]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      {...ariaPressed(selected)}
      accessibilityLabel={accessibilityLabel ?? label}
    >
      <View style={styles.iconWrap}>
        <IconBadge
          icon={icon}
          color={color}
          shape={shape}
          size={40}
          iconSize={ICON_SIZES.large}
          roundedRadius={12}
          backgroundAlpha={13}
        />
        {checkmark && selected && (
          <View style={[styles.checkmark, { backgroundColor: color }]}>
            <Ionicons name={ICONS.check} size={ICON_SIZES.mark} color={c.background} />
          </View>
        )}
        {count != null && count > 0 && (
          <View style={[styles.countBadge, { backgroundColor: c.background, borderColor: c.border }]}>
            <Text style={{ color: c.textSecondary, fontSize: fs(FONT_SIZES.micro), fontWeight: FONT_WEIGHTS.bold }}>{count}</Text>
          </View>
        )}
      </View>
      <Text
        style={[
          styles.name,
          {
            color: dashed ? c.textSecondary : c.text,
            fontSize: fs(FONT_SIZES.tiny),
            lineHeight: fs(FONT_SIZES.tiny) * 1.2,
          },
        ]}
        numberOfLines={1}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}

export default memo(CategoryTile);

const styles = StyleSheet.create({
  item: {
    width: '22%',
    minHeight: 80,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.xsMid,
    paddingVertical: SPACING.sm,
    // Reserve the selected border so selecting a tile never changes its size.
    borderWidth: BORDER_WIDTH.thick,
    borderColor: TRANSPARENT,
  },
  dashedItem: {
    borderWidth: BORDER_WIDTH.thin,
    borderStyle: 'dashed',
    backgroundColor: TRANSPARENT,
  },
  iconWrap: {
    position: 'relative',
    marginBottom: SPACING.xs,
  },
  checkmark: {
    position: 'absolute',
    top: -2,
    right: -2,
    width: 18,
    height: 18,
    borderRadius: PILL_RADIUS,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countBadge: {
    position: 'absolute',
    top: -4,
    left: -8,
    minWidth: 16,
    height: 16,
    paddingHorizontal: SPACING.xs,
    borderRadius: CONTROL_BORDER_RADIUS,
    borderWidth: BORDER_WIDTH.hairline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: {
    fontWeight: FONT_WEIGHTS.medium,
    textAlign: 'center',
    includeFontPadding: false,
  },
});
