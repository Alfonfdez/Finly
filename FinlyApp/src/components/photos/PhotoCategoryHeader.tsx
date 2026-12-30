import { memo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { useFormatBytes } from '../../hooks/useFormatBytes';
import { t, getDisplayCategoryName } from '../../i18n';
import { ICONS, ICON_SIZES } from '../../constants/icons';
import { PHOTO_LIBRARY_METRICS } from '../../constants/layout';
import { FONT_SIZES } from '../../constants/fontSizes';
import { SPACING } from '../../constants/spacing';
import { FONT_WEIGHTS } from '../../constants/fontWeights';
import { BADGE_KINDS, badgeShapeFor } from '../../utils/badgeShape';
import { DISABLED_CONTROL_OPACITY } from '../componentStyles';
import IconBadge from '../IconBadge';
import type { PhotoCategoryGroup } from '../../utils/photoLibrary';

interface Props {
  group: PhotoCategoryGroup;
  onPress: () => void;
  disabled?: boolean;
}

/** Category section header: badge, localized name, photo count/size and chevron. */
function PhotoCategoryHeader({ group, onPress, disabled = false }: Props) {
  const { activeColors: c, config } = useConfig();
  const fs = useFontSize();
  const formatBytes = useFormatBytes();
  const labels = t();
  const name = getDisplayCategoryName({ id: group.id, name: group.name });

  return (
    <TouchableOpacity
      style={[styles.row, disabled && styles.disabled]}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={name}
      accessibilityState={{ disabled }}
    >
      <IconBadge
        icon={group.icon}
        color={group.color}
        shape={badgeShapeFor(config, BADGE_KINDS.category)}
        size={PHOTO_LIBRARY_METRICS.sectionBadgeSize}
        iconSize={ICON_SIZES.action}
      />
      <View style={styles.info}>
        <Text
          numberOfLines={1}
          style={[styles.name, { color: c.text, fontSize: fs(FONT_SIZES.title) }]}
        >
          {name}
        </Text>
        <Text style={[styles.meta, { color: c.textSecondary, fontSize: fs(FONT_SIZES.compact) }]}>
          {labels.photos_section_count(group.photoCount, formatBytes(group.bytes))}
        </Text>
      </View>
      <Ionicons name={ICONS.chevronForward} size={ICON_SIZES.body} color={c.textSecondary} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  disabled: {
    opacity: DISABLED_CONTROL_OPACITY,
  },
  info: {
    flex: 1,
    gap: SPACING.xxs,
  },
  name: {
    fontWeight: FONT_WEIGHTS.bold,
    flexShrink: 1,
  },
  meta: {
    fontWeight: FONT_WEIGHTS.medium,
  },
});

export default memo(PhotoCategoryHeader);
