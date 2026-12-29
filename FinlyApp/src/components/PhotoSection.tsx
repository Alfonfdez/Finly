import { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { t } from '../i18n';
import { MAX_PHOTOS } from '../constants/types';
import { WHITE } from '../constants/themes';
import { ICONS, ICON_SIZES } from '../constants/icons';
import { isNative } from '../utils/platform';
import DeleteConfirmationModal from './DeleteConfirmationModal';
import FormSectionHeader from './form/FormSectionHeader';
import ModalShell from './ModalShell';
import ModalHeader from './ModalHeader';
import { CARD_BORDER_RADIUS, BUTTON_BORDER_RADIUS, CONTROL_BORDER_RADIUS, HIT_SLOP_LARGE, BORDER_WIDTH, PILL_RADIUS, PHOTO_TILE_SIZE, PHOTO_REMOVE_BADGE_SIZE } from './componentStyles';
import { FONT_SIZES } from '../constants/fontSizes';
import { SPACING } from '../constants/spacing';
import { FONT_WEIGHTS } from '../constants/fontWeights';
import { Z_INDEX_RAISED } from '../constants/layout';

interface Props {
  photos: string[];
  onTakePhoto: () => void;
  onPickFromGallery: () => void;
  onRemovePhoto: (uri: string) => void;
}

export default function PhotoSection({ photos, onTakePhoto, onPickFromGallery, onRemovePhoto }: Props) {
  const [sourceModalVisible, setSourceModalVisible] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [photoToDelete, setPhotoToDelete] = useState<string | null>(null);
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = t();

  const handleSourceOption = (action: () => void) => {
    setSourceModalVisible(false);
    action();
  };

  const handlePressDelete = (uri: string) => {
    setPhotoToDelete(uri);
    setDeleteModalVisible(true);
  };

  const handleConfirmDelete = () => {
    if (photoToDelete) {
      onRemovePhoto(photoToDelete);
    }
    setDeleteModalVisible(false);
    setPhotoToDelete(null);
  };

  const handleCancelDelete = () => {
    setDeleteModalVisible(false);
    setPhotoToDelete(null);
  };

  const canAddMore = photos.length < MAX_PHOTOS;

  return (
    <View style={styles.container}>
      <FormSectionHeader title={labels.add_photos} icon={ICONS.image} />
      <View style={styles.photoRow}>
        {photos.map((uri, index) => (
          <View key={`${uri}-${index}`} style={styles.photoWrapper}>
            <View style={[styles.photoButton, { backgroundColor: c.surface }]}>
              <Image source={{ uri }} style={styles.photoThumbnail} />
            </View>
            <TouchableOpacity
              style={[styles.removeButton, { backgroundColor: c.red }]}
              onPress={() => handlePressDelete(uri)}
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
            onPress={() => setSourceModalVisible(true)}
            accessibilityRole="button"
            accessibilityLabel={labels.add_photo_title}
          >
            <Ionicons name={ICONS.add} size={ICON_SIZES.fab} color={c.textSecondary} accessible={false} />
          </TouchableOpacity>
        )}
      </View>

      <ModalShell
        visible={sourceModalVisible}
        onClose={() => setSourceModalVisible(false)}
        backgroundColor={c.background}
      >
        <ModalHeader title={labels.add_photo_title} icon={ICONS.image} />
        {isNative && (
          <TouchableOpacity
            style={[styles.modalOption, { backgroundColor: c.surface }]}
            onPress={() => handleSourceOption(onTakePhoto)}
            accessibilityRole="button"
          >
            <Ionicons name={ICONS.camera} size={ICON_SIZES.large} color={c.primary} accessible={false} />
            <Text style={[styles.modalOptionText, { color: c.text, fontSize: fs(FONT_SIZES.label) }]}>
              {labels.add_photo_camera}
            </Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          style={[styles.modalOption, { backgroundColor: c.surface }]}
          onPress={() => handleSourceOption(onPickFromGallery)}
          accessibilityRole="button"
        >
          <Ionicons name={ICONS.gallery} size={ICON_SIZES.large} color={c.primary} accessible={false} />
          <Text style={[styles.modalOptionText, { color: c.text, fontSize: fs(FONT_SIZES.label) }]}>
            {labels.add_photo_gallery}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.modalCancelButton, { backgroundColor: c.background, borderColor: c.border, borderWidth: BORDER_WIDTH.hairline }]}
          onPress={() => setSourceModalVisible(false)}
          accessibilityRole="button"
          accessibilityLabel={labels.cancel}
        >
          <Text style={[styles.modalCancelText, { color: c.text, fontSize: fs(FONT_SIZES.body) }]}>
            {labels.cancel}
          </Text>
        </TouchableOpacity>
      </ModalShell>

      <DeleteConfirmationModal
        visible={deleteModalVisible}
        title={labels.photo_delete_title}
        message={labels.photo_delete_message}
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: SPACING.lg,
  },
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
  modalOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    borderRadius: CONTROL_BORDER_RADIUS,
    marginBottom: SPACING.sm,
    gap: SPACING.md,
  },
  modalOptionText: {
    fontWeight: FONT_WEIGHTS.medium,
  },
  modalCancelButton: {
    padding: SPACING.md,
    borderRadius: CONTROL_BORDER_RADIUS,
    alignItems: 'center',
    marginTop: SPACING.sm,
    width: '100%',
  },
  modalCancelText: {
    fontWeight: FONT_WEIGHTS.semibold,
  },
});
