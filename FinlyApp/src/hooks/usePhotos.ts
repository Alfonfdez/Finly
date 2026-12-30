import { useState, useEffect, useCallback, useRef } from 'react';
import * as ImagePicker from 'expo-image-picker';
import { PHOTO_QUALITY } from '../constants/photo';
import { deletePhotoFile } from '../utils/photoUtils';
import { savePickedPhoto } from '../utils/photoSave';
import { t } from '../i18n';
import { ERROR_PREFIXES, logError, showErrorAlert } from '../utils/errors';

export function usePhotos(initialPhotos: string[] = []) {
  const [photos, setPhotos] = useState<string[]>(initialPhotos);
  const initialPhotoSet = useRef(new Set(initialPhotos));
  const removedPhotos = useRef(new Set<string>());
  const createdPhotos = useRef(new Set<string>());

  useEffect(() => () => {
    const uris = [...createdPhotos.current];
    createdPhotos.current.clear();
    for (const uri of uris) void deletePhotoFile(uri);
  }, []);

  const addAsset = useCallback(async (asset: ImagePicker.ImagePickerAsset) => {
    try {
      const uri = await savePickedPhoto(asset);
      createdPhotos.current.add(uri);
      setPhotos(prev => [...prev, uri]);
    } catch (err) {
      logError(ERROR_PREFIXES.photoEncode, err);
      showErrorAlert(t());
    }
  }, []);

  const handleTakePhoto = useCallback(async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') return;
    const result = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: PHOTO_QUALITY });
    if (!result.canceled && result.assets[0]) {
      await addAsset(result.assets[0]);
    }
  }, [addAsset]);

  const handlePickFromGallery = useCallback(async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') return;
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: PHOTO_QUALITY });
    if (!result.canceled && result.assets[0]) {
      await addAsset(result.assets[0]);
    }
  }, [addAsset]);

  const handleRemovePhoto = useCallback(async (uri: string) => {
    // Existing photos are still referenced by the saved row until the repository
    // update commits; only files created in this form session can be deleted here.
    if (createdPhotos.current.has(uri) && !initialPhotoSet.current.has(uri)) {
      removedPhotos.current.add(uri);
    }
    setPhotos(prev => prev.filter(p => p !== uri));
  }, []);

  const finalizePhotos = useCallback(async () => {
    const uris = [...removedPhotos.current];
    removedPhotos.current.clear();
    createdPhotos.current.clear();
    for (const uri of uris) {
      try {
        await deletePhotoFile(uri);
      } catch (err) {
        logError(ERROR_PREFIXES.photoDelete, err);
      }
    }
  }, []);

  return { photos, handleTakePhoto, handlePickFromGallery, handleRemovePhoto, finalizePhotos };
}
