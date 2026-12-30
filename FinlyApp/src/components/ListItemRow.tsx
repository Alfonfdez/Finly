import { memo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import type { ReactNode } from 'react';
import type { AccessibilityRole, AccessibilityState, StyleProp, ViewStyle } from 'react-native';
import type { BadgeShape } from '../constants/types';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { ariaPressed, ariaStateFrom } from '../utils/accessibility';
import IconBadge from './IconBadge';
import { ICON_SIZES } from '../constants/icons';
import { FONT_SIZES } from '../constants/fontSizes';
import { SPACING } from '../constants/spacing';
import { FONT_WEIGHTS } from '../constants/fontWeights';
import { BADGE_SIZES, BORDER_WIDTH } from './componentStyles';

interface HitSlopLike {
  top?: number;
  bottom?: number;
  left?: number;
  right?: number;
}

interface Props {
  title: string;
  icon?: string;
  color?: string;
  shape?: BadgeShape;
  badgeSize?: number;
  badgeIconSize?: number;
  badgeRadius?: number;
  badgeAlpha?: number;
  titleSize?: number;
  titleLines?: number;
  subtitle?: string;
  subtitleSize?: number;
  subtitleLines?: number;
  leading?: ReactNode;
  meta?: ReactNode;
  middle?: ReactNode;
  right?: ReactNode;
  onPress?: () => void;
  activeOpacity?: number;
  hitSlop?: number | HitSlopLike;
  divider?: boolean;
  badgeGap?: number;
  style?: StyleProp<ViewStyle>;
  /** Extra layout for the right slot (it is capped and never shrinks). */
  rightStyle?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  accessibilityState?: AccessibilityState;
  /** Defaults to a button; select-mode rows use a checkbox with a checked state. */
  accessibilityRole?: AccessibilityRole;
}

function ListItemRow({
  title,
  icon,
  color,
  shape,
  badgeSize = BADGE_SIZES.row,
  badgeIconSize = ICON_SIZES.control,
  badgeRadius,
  badgeAlpha,
  titleSize = FONT_SIZES.body,
  titleLines = 1,
  meta,
  subtitle,
  subtitleSize = FONT_SIZES.small,
  subtitleLines = 1,
  leading,
  middle,
  right,
  onPress,
  activeOpacity,
  hitSlop,
  divider = false,
  badgeGap = SPACING.md,
  style,
  rightStyle,
  accessibilityLabel,
  accessibilityState,
  accessibilityRole,
}: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const role = accessibilityRole ?? 'button';
  const isCheckbox = role === 'checkbox';
  const ariaProps = isCheckbox
    ? ariaStateFrom(accessibilityState)
    : {
      ...ariaStateFrom(accessibilityState ? { ...accessibilityState, selected: undefined } : undefined),
      ...ariaPressed(accessibilityState?.selected),
    };

  const content = (
    <>
      {leading != null && <View style={[styles.leading, { marginRight: badgeGap }]}>{leading}</View>}
      {icon && color && shape && (
        <IconBadge
          icon={icon}
          color={color}
          shape={shape}
          size={badgeSize}
          iconSize={badgeIconSize}
          roundedRadius={badgeRadius}
          backgroundAlpha={badgeAlpha}
          style={[styles.leading, { marginRight: badgeGap }]}
        />
      )}
      <View style={styles.info}>
        <Text style={[styles.title, { color: c.text, fontSize: fs(titleSize) }]} numberOfLines={titleLines}>
          {title}
        </Text>
        {meta}
        {subtitle ? (
          <Text style={[styles.subtitle, { color: c.textSecondary, fontSize: fs(subtitleSize) }]} numberOfLines={subtitleLines}>
            {subtitle}
          </Text>
        ) : null}
        {middle}
      </View>
      {right != null && <View style={[styles.right, rightStyle]}>{right}</View>}
    </>
  );

  const rowStyle = [styles.row, divider && { borderBottomWidth: BORDER_WIDTH.hairline, borderBottomColor: c.border }, style];

  if (!onPress) {
    return <View style={rowStyle}>{content}</View>;
  }

  return (
    <TouchableOpacity
      style={rowStyle}
      onPress={onPress}
      accessibilityRole={role}
      activeOpacity={activeOpacity}
      hitSlop={hitSlop}
      accessibilityLabel={accessibilityLabel}
      accessibilityState={accessibilityState}
      {...ariaProps}
    >
      {content}
    </TouchableOpacity>
  );
}

export default memo(ListItemRow);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
  },
  leading: {
    alignSelf: 'center',
  },
  info: { flex: 1 },
  title: { fontWeight: FONT_WEIGHTS.medium },
  subtitle: { marginTop: SPACING.xxs },
  /**
   * The right slot keeps its share of the row instead of growing until the
   * title/subtitle column collapses (a 13-digit balance used to eat it).
   */
  right: { flexShrink: 0, maxWidth: '48%', alignItems: 'flex-end' },
});
