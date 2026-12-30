import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { ICONS, ICON_SIZES } from '../../constants/icons';
import { PHOTO_LIBRARY_METRICS } from '../../constants/layout';
import { FONT_SIZES } from '../../constants/fontSizes';
import { FONT_WEIGHTS } from '../../constants/fontWeights';
import { BORDER_WIDTH, CONTROL_BORDER_RADIUS } from '../componentStyles';
import SelectionCheckbox from '../SelectionCheckbox';
import type { PhotoEntry } from '../../utils/photoLibrary';

interface Props {
  photo: PhotoEntry;
  selected: boolean;
  selectMode: boolean;
  accessibilityLabel: string;
  onPress: () => void;
}

/** Pressable photo tile with its missing state, shared-count badge and selection chip. */
export default function PhotoCellThumbnail({
  photo,
  selected,
  selectMode,
  accessibilityLabel,
  onPress,
}: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();

  return (
    <Pressable
      onPress={onPress}
      disabled={photo.missing}
      style={[
        styles.tile,
        {
          borderColor: photo.missing ? c.warning : selected ? c.primary : c.border,
          borderWidth: !photo.missing && selected ? BORDER_WIDTH.thick : BORDER_WIDTH.hairline,
          backgroundColor: c.surface,
        },
      ]}
      accessibilityRole={selectMode && !photo.missing ? 'checkbox' : 'button'}
      accessibilityLabel={accessibilityLabel}
      accessibilityState={selectMode && !photo.missing ? { checked: selected } : undefined}
    >
      {photo.missing ? (
        <Ionicons name={ICONS.warning} size={ICON_SIZES.large} color={c.warning} />
      ) : (
        <Image source={{ uri: photo.uri }} style={styles.image} />
      )}
      {photo.sharedWith > 1 ? (
        <View style={[styles.sharedBadge, { backgroundColor: c.primary }]}>
          <Text style={[styles.sharedText, { color: c.background, fontSize: fs(FONT_SIZES.micro) }]}>
            {photo.sharedWith}
          </Text>
        </View>
      ) : null}
      {selectMode && !photo.missing ? (
        <View style={[styles.selectionChip, { backgroundColor: c.surface, borderColor: c.border }]}>
          <SelectionCheckbox selected={selected} />
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: {
    width: PHOTO_LIBRARY_METRICS.tileSize,
    height: PHOTO_LIBRARY_METRICS.tileSize,
    borderRadius: CONTROL_BORDER_RADIUS,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  sharedBadge: {
    position: 'absolute',
    right: PHOTO_LIBRARY_METRICS.badgeOffset,
    bottom: PHOTO_LIBRARY_METRICS.badgeOffset,
    minWidth: PHOTO_LIBRARY_METRICS.badgeSize,
    height: PHOTO_LIBRARY_METRICS.badgeSize,
    borderRadius: PHOTO_LIBRARY_METRICS.badgeSize / 2,
    paddingHorizontal: PHOTO_LIBRARY_METRICS.badgePadding,
    alignItems: 'center',
    justifyContent: 'center',
    pointerEvents: 'none',
  },
  sharedText: {
    fontWeight: FONT_WEIGHTS.bold,
  },
  selectionChip: {
    position: 'absolute',
    top: PHOTO_LIBRARY_METRICS.badgeOffset,
    left: PHOTO_LIBRARY_METRICS.badgeOffset,
    width: PHOTO_LIBRARY_METRICS.selectionChipSize,
    height: PHOTO_LIBRARY_METRICS.selectionChipSize,
    borderRadius: PHOTO_LIBRARY_METRICS.selectionChipSize / 2,
    borderWidth: BORDER_WIDTH.hairline,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
