import { memo } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { isWeb } from '../utils/platform';
import { t } from '../i18n';
import type { Tag } from '../database/types';
import { UNTAGGED_ID } from '../database/helpers';
import { withAlpha } from '../utils/color';
import { ariaPressed } from '../utils/accessibility';
import { TRANSPARENT } from '../constants/themes';
import { CHIP_BORDER_RADIUS, BORDER_WIDTH } from './componentStyles';
import { FONT_SIZES } from '../constants/fontSizes';
import { SPACING } from '../constants/spacing';
import { FONT_WEIGHTS } from '../constants/fontWeights';
import { ALPHA_SPECIAL } from '../constants/alpha';

interface Props {
  tags: Tag[];
  activeTagIds: number[];
  onToggle: (id: number) => void;
  onClear: () => void;
  style?: StyleProp<ViewStyle>;
}

function TagFilterBarInner({ tags, activeTagIds, onToggle, onClear, style }: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = t();

  if (tags.length === 0) return null;

  const renderChip = (label: string, id: number, isSelected: boolean, onPress?: () => void, isSpecial = false) => (
    <TouchableOpacity
      key={id}
      style={[
        styles.chip,
        {
          backgroundColor: isSelected && isSpecial ? withAlpha(c.primary, ALPHA_SPECIAL) : isSelected ? c.primary : isSpecial ? TRANSPARENT : c.surface,
          borderWidth: !isSelected && isSpecial ? BORDER_WIDTH.hairline : BORDER_WIDTH.none,
          borderColor: c.border,
        },
      ]}
      onPress={onPress ?? (() => onToggle(id))}
      accessibilityRole="button"
      accessibilityState={{ selected: isSelected }}
      {...ariaPressed(isSelected)}
    >
      <Text
        style={[
          styles.chipText,
          {
            color: isSelected && isSpecial ? withAlpha(c.background, ALPHA_SPECIAL) : isSelected ? c.background : isSpecial ? c.textSecondary : c.primary,
            fontSize: fs(FONT_SIZES.compact),
          },
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, style]}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={isWeb}
        contentContainerStyle={[styles.scrollContent, isWeb && styles.webScrollContent]}
      >
        {renderChip(labels.home_tag_all, -2, activeTagIds.length === 0, onClear, true)}
        {renderChip(labels.home_tag_untagged, UNTAGGED_ID, activeTagIds.includes(UNTAGGED_ID), undefined, true)}
        {tags.map(tag =>
          renderChip(tag.name, tag.id, activeTagIds.includes(tag.id)),
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: SPACING.sm,
  },
  scrollContent: {
    paddingHorizontal: SPACING.lg,
    gap: SPACING.sm,
  },
  webScrollContent: {
    paddingBottom: SPACING.lg,
  },
  chip: {
    paddingHorizontal: SPACING.mdMid,
    paddingVertical: SPACING.xsMid,
    borderRadius: CHIP_BORDER_RADIUS,
  },
  chipText: {
    fontWeight: FONT_WEIGHTS.medium,
  },
});

const TagFilterBar = memo(TagFilterBarInner);
export default TagFilterBar;
