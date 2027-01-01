import { View, TouchableOpacity, Image, StyleSheet } from 'react-native';
import { t } from '../../i18n';
import { DETAIL_PHOTO_SIZE, CONTROL_BORDER_RADIUS } from '../componentStyles';
import { SPACING } from '../../constants/spacing';

interface Props {
  photos: string[];
  onOpenPhoto: (index: number) => void;
}

export default function DetailsPhotoGrid({ photos, onOpenPhoto }: Props) {
  const labels = t();

  return (
    <View style={styles.photoGrid}>
      {photos.map((uri, index) => (
        <TouchableOpacity
          key={`${uri}-${index}`}
          onPress={() => onOpenPhoto(index)}
          accessibilityRole="button"
          accessibilityLabel={`${labels.details_photo} ${index + 1}`}
        >
          <Image source={{ uri }} style={styles.photoThumbnail} />
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  photoGrid: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  photoThumbnail: {
    width: DETAIL_PHOTO_SIZE,
    height: DETAIL_PHOTO_SIZE,
    borderRadius: CONTROL_BORDER_RADIUS,
  },
});
