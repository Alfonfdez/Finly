import { View, StyleSheet } from 'react-native';
import { t } from '../i18n';
import { ICONS } from '../constants/icons';
import { usePhotoSection } from '../hooks/usePhotoSection';
import DeleteConfirmationModal from './DeleteConfirmationModal';
import FormSectionHeader from './form/FormSectionHeader';
import PhotoThumbnailGrid from './photos/PhotoThumbnailGrid';
import PhotoSourceModal from './photos/PhotoSourceModal';
import { SPACING } from '../constants/spacing';

interface Props {
  photos: string[];
  onTakePhoto: () => void;
  onPickFromGallery: () => void;
  onRemovePhoto: (uri: string) => void;
}

export default function PhotoSection({ photos, onTakePhoto, onPickFromGallery, onRemovePhoto }: Props) {
  const labels = t();
  const {
    sourceModalVisible, deleteModalVisible, openSourceModal, closeSourceModal,
    handleSourceOption, handlePressDelete, handleConfirmDelete, handleCancelDelete, canAddMore,
  } = usePhotoSection({ photos, onRemovePhoto });

  return (
    <View style={styles.container}>
      <FormSectionHeader title={labels.add_photos} icon={ICONS.image} />
      <PhotoThumbnailGrid
        photos={photos}
        canAddMore={canAddMore}
        onPressDelete={handlePressDelete}
        onPressAdd={openSourceModal}
      />
      <PhotoSourceModal
        visible={sourceModalVisible}
        onClose={closeSourceModal}
        onSelectOption={handleSourceOption}
        onTakePhoto={onTakePhoto}
        onPickFromGallery={onPickFromGallery}
      />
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
});
