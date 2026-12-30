import { memo } from 'react';
import { View, Text, Image, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { useFormatBytes } from '../../hooks/useFormatBytes';
import { t } from '../../i18n';
import { ICONS, ICON_SIZES } from '../../constants/icons';
import { PHOTO_LIBRARY_METRICS } from '../../constants/layout';
import { FONT_SIZES } from '../../constants/fontSizes';
import { SPACING } from '../../constants/spacing';
import { FONT_WEIGHTS } from '../../constants/fontWeights';
import { BORDER_WIDTH, CONTROL_BORDER_RADIUS, PILL_RADIUS } from '../componentStyles';
import SelectionCheckbox from '../SelectionCheckbox';
import type { PhotoEntry } from '../../utils/photoLibrary';

interface Props {
  photo: PhotoEntry;
  selectMode: boolean;
  selected: boolean;
  onPress: () => void;
}

/** One photo tile with its per-photo size, missing placeholder and selection state. */
function PhotoCell({ photo, selectMode, selected, onPress }: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = t();
  const formatBytes = useFormatBytes();
  const sizeLabel = photo.missing ? labels.photos_missing_photo : formatBytes(photo.bytes);
  const accessibilityLabel = photo.missing
    ? labels.photos_missing_photo
    : labels.photos_photo_label(formatBytes(photo.bytes));

  return (
    <View style={styles.cell}>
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
        {selectMode && !photo.missing ? (
          <View style={[styles.selectionChip, { backgroundColor: c.surface, borderColor: c.border }]}>
            <SelectionCheckbox selected={selected} />
          </View>
        ) : null}
      </Pressable>
      <Text
        numberOfLines={2}
        style={[styles.size, { color: c.textSecondary, fontSize: fs(FONT_SIZES.micro) }]}
      >
        {sizeLabel}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  cell: {
    width: PHOTO_LIBRARY_METRICS.cellWidth,
    alignItems: 'center',
    gap: SPACING.xs,
  },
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
  selectionChip: {
    position: 'absolute',
    top: PHOTO_LIBRARY_METRICS.badgeOffset,
    left: PHOTO_LIBRARY_METRICS.badgeOffset,
    width: PHOTO_LIBRARY_METRICS.selectionChipSize,
    height: PHOTO_LIBRARY_METRICS.selectionChipSize,
    borderRadius: PILL_RADIUS,
    borderWidth: BORDER_WIDTH.hairline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  size: {
    textAlign: 'center',
    fontWeight: FONT_WEIGHTS.medium,
  },
});

export default memo(PhotoCell);
