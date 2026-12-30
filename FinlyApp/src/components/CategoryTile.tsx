import { memo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';
import type { BadgeShape } from '../constants/types';
import { BADGE_SHAPES } from '../constants/types';
import { ICON_SIZES } from '../constants/icons';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { ariaPressed, ariaStateFrom } from '../utils/accessibility';
import { withAlpha } from '../utils/color';
import { TRANSPARENT } from '../constants/themes';
import IconBadge from './IconBadge';
import SelectionChip from './SelectionChip';
import {
  BADGE_SIZES,
  CARD_BORDER_RADIUS,
  PILL_RADIUS,
  CONTROL_BORDER_RADIUS,
  BORDER_WIDTH,
  COUNT_BADGE_MIN_SIZE,
  SELECTION_CHIP_SIZE,
  TILE_CORNER_INSET,
} from './componentStyles';
import { FONT_SIZES } from '../constants/fontSizes';
import { SPACING } from '../constants/spacing';
import { FONT_WEIGHTS } from '../constants/fontWeights';
import { ALPHA_HIGHLIGHT, ALPHA_CHIP } from '../constants/alpha';

interface Props {
  icon: string;
  color: string;
  shape: BadgeShape;
  label: string;
  selected?: boolean;
  /** Bulk select mode: corner checkbox chip on every tile and primary selected border. */
  selectMode?: boolean;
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
  selectMode = false,
  count,
  dashed = false,
  onPress,
  accessibilityLabel,
  style,
}: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const round = shape === BADGE_SHAPES.circle;
  const selectedBorderColor = selectMode ? c.primary : color;

  return (
    <TouchableOpacity
      style={[
        styles.item,
        style,
        { borderRadius: round ? PILL_RADIUS : CARD_BORDER_RADIUS },
        dashed
          ? [styles.dashedItem, { borderColor: c.border }]
          : {
            backgroundColor: selected ? withAlpha(color, ALPHA_HIGHLIGHT) : c.surface,
            ...(selectMode && {
              borderColor: selected ? selectedBorderColor : c.border,
            }),
            ...(!selectMode && selected && { borderColor: selectedBorderColor }),
          },
      ]}
      onPress={onPress}
      accessibilityRole={selectMode ? 'checkbox' : 'button'}
      accessibilityState={selectMode ? { checked: selected } : { selected }}
      {...(selectMode ? ariaStateFrom({ checked: selected }) : ariaPressed(selected))}
      accessibilityLabel={accessibilityLabel ?? label}
    >
      <View style={styles.iconWrap}>
        <IconBadge
          icon={icon}
          color={color}
          shape={shape}
          size={BADGE_SIZES.tile}
          iconSize={ICON_SIZES.large}
          roundedRadius={CARD_BORDER_RADIUS}
          backgroundAlpha={ALPHA_CHIP}
        />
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
      {selectMode && !dashed && (
        <View style={styles.selectionChip}>
          <SelectionChip selected={selected} size={SELECTION_CHIP_SIZE} />
        </View>
      )}
    </TouchableOpacity>
  );
}

export default memo(CategoryTile);

const ITEM_MIN_HEIGHT = 80;

const styles = StyleSheet.create({
  item: {
    width: '22%',
    minHeight: ITEM_MIN_HEIGHT,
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
  selectionChip: {
    position: 'absolute',
    top: TILE_CORNER_INSET,
    right: TILE_CORNER_INSET,
  },
  countBadge: {
    position: 'absolute',
    top: -SPACING.xs,
    left: -SPACING.sm,
    minWidth: COUNT_BADGE_MIN_SIZE,
    height: COUNT_BADGE_MIN_SIZE,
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
