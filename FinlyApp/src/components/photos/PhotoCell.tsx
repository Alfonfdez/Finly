import { memo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { useFormatBytes } from '../../hooks/useFormatBytes';
import { t, getDisplayCategoryName } from '../../i18n';
import { PHOTO_LIBRARY_METRICS } from '../../constants/layout';
import { FONT_SIZES } from '../../constants/fontSizes';
import { FONT_WEIGHTS } from '../../constants/fontWeights';
import { photoCellMeta, photoOwnerTitle } from '../../utils/photoItemMeta';
import type { PhotoEntry, PhotoOwner } from '../../utils/photoLibrary';
import PhotoCellThumbnail from './PhotoCellThumbnail';
import PhotoSharedCaption from './PhotoSharedCaption';

interface Props {
  transactionId: number;
  photo: PhotoEntry;
  selectMode: boolean;
  selectedIds: ReadonlySet<string>;
  onPress: () => void;
  onShowOwners: (photo: PhotoEntry, currentTransactionId: number) => void;
}

/** One photo cell inside a transaction card: tile, size and shared caption. */
function PhotoCell({
  transactionId,
  photo,
  selectMode,
  selectedIds,
  onPress,
  onShowOwners,
}: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = t();
  const formatBytes = useFormatBytes();
  const ownerTitle = (owner: PhotoOwner) =>
    photoOwnerTitle(owner, getDisplayCategoryName({ id: owner.categoryId, name: owner.categoryName }));
  const { selected, sharedCaption } = photoCellMeta({
    transactionId,
    photo,
    selectedIds,
    labels,
    ownerTitle,
  });
  const sizeLabel = photo.missing ? labels.photos_missing_photo : formatBytes(photo.bytes);
  const accessibilityLabel = photo.missing
    ? labels.photos_missing_photo
    : [labels.photos_photo_label(formatBytes(photo.bytes)), sharedCaption]
      .filter(Boolean)
      .join(', ');

  return (
    <View style={styles.cell}>
      <PhotoCellThumbnail
        photo={photo}
        selected={selected}
        selectMode={selectMode}
        accessibilityLabel={accessibilityLabel}
        onPress={onPress}
      />
      <Text
        numberOfLines={2}
        style={[styles.size, { color: c.textSecondary, fontSize: fs(FONT_SIZES.micro) }]}
      >
        {sizeLabel}
      </Text>
      {sharedCaption ? (
        <PhotoSharedCaption
          caption={sharedCaption}
          onPress={() => onShowOwners(photo, transactionId)}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  cell: {
    width: PHOTO_LIBRARY_METRICS.cellWidth,
    alignItems: 'center',
    gap: PHOTO_LIBRARY_METRICS.cellGap,
  },
  size: {
    textAlign: 'center',
    fontWeight: FONT_WEIGHTS.medium,
  },
});

export default memo(PhotoCell);
