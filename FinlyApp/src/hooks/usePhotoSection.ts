import { useState } from 'react';
import { MAX_PHOTOS } from '../constants/types';

interface Options {
  photos: string[];
  onRemovePhoto: (uri: string) => void;
}

export function usePhotoSection({ photos, onRemovePhoto }: Options) {
  const [sourceModalVisible, setSourceModalVisible] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [photoToDelete, setPhotoToDelete] = useState<string | null>(null);

  const openSourceModal = () => setSourceModalVisible(true);
  const closeSourceModal = () => setSourceModalVisible(false);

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

  return {
    sourceModalVisible,
    deleteModalVisible,
    openSourceModal,
    closeSourceModal,
    handleSourceOption,
    handlePressDelete,
    handleConfirmDelete,
    handleCancelDelete,
    canAddMore,
  };
}
