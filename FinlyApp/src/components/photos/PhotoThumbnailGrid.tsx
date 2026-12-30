import { View, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../../context/ConfigContext';
import { t } from '../../i18n';
import { WHITE } from '../../constants/themes';
import { ICONS, ICON_SIZES } from '../../constants/icons';
import {
  CARD_BORDER_RADIUS, BUTTON_BORDER_RADIUS, HIT_SLOP_LARGE, BORDER_WIDTH,
  PILL_RADIUS, PHOTO_TILE_SIZE, PHOTO_REMOVE_BADGE_SIZE,
} from '../componentStyles';
import { SPACING } from '../../constants/spacing';
import { Z_INDEX_RAISED } from '../../constants/layout';

interface Props {
  photos: string[];
  canAddMore: boolean;
  onPressDelete: (uri: string) => void;
  onPressAdd: () => void;
}

export default function PhotoThumbnailGrid({ photos, canAddMore, onPressDelete, onPressAdd }: Props) {
  const { activeColors: c } = useConfig();
  const labels = t();

  return (
    <View style={styles.photoRow}>
      {photos.map((uri, index) => (
        <View key={`${uri}-${index}`} style={styles.photoWrapper}>
          <View style={[styles.photoButton, { backgroundColor: c.surface }]}>
            <Image source={{ uri }} style={styles.photoThumbnail} />
          </View>
          <TouchableOpacity
            style={[styles.removeButton, { backgroundColor: c.red }]}
            onPress={() => onPressDelete(uri)}
            accessibilityRole="button"
            accessibilityLabel={labels.photo_remove}
            hitSlop={HIT_SLOP_LARGE}
          >
            <Ionicons name={ICONS.close} size={ICON_SIZES.inline} color={WHITE} accessible={false} />
          </TouchableOpacity>
        </View>
      ))}
      {canAddMore && (
        <TouchableOpacity
          style={[styles.photoButton, styles.addButton, { backgroundColor: c.surface, borderColor: c.border }]}
          onPress={onPressAdd}
          accessibilityRole="button"
          accessibilityLabel={labels.add_photo_title}
        >
          <Ionicons name={ICONS.add} size={ICON_SIZES.fab} color={c.textSecondary} accessible={false} />
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  photoRow: {
    flexDirection: 'row',
    gap: SPACING.smMid,
  },
  photoWrapper: {
    position: 'relative',
  },
  photoButton: {
    width: PHOTO_TILE_SIZE,
    height: PHOTO_TILE_SIZE,
    borderRadius: CARD_BORDER_RADIUS,
    borderWidth: BORDER_WIDTH.thick,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  addButton: {
    borderStyle: 'dashed',
  },
  photoThumbnail: {
    width: '100%',
    height: '100%',
    borderRadius: BUTTON_BORDER_RADIUS,
  },
  removeButton: {
    position: 'absolute',
    top: -SPACING.xsMid,
    right: -SPACING.xsMid,
    width: PHOTO_REMOVE_BADGE_SIZE,
    height: PHOTO_REMOVE_BADGE_SIZE,
    borderRadius: PILL_RADIUS,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: Z_INDEX_RAISED,
  },
});
