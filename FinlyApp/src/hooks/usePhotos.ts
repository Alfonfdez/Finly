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
  const createdPhotos = useRef(new Set<string>());
  const photosRef = useRef(photos);

  useEffect(() => {
    photosRef.current = photos;
  }, [photos]);

  useEffect(() => () => {
    const uris = [...createdPhotos.current];
    createdPhotos.current.clear();
    for (const uri of uris) void deletePhotoFile(uri);
  }, []);

  const addAsset = useCallback(async (asset: ImagePicker.ImagePickerAsset) => {
    try {
      const saved = await savePickedPhoto(asset);
      if (saved.created) createdPhotos.current.add(saved.uri);
      setPhotos(prev => (prev.includes(saved.uri) ? prev : [...prev, saved.uri]));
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
    if (createdPhotos.current.has(uri) && !initialPhotoSet.current.has(uri)) {
      createdPhotos.current.delete(uri);
      try {
        await deletePhotoFile(uri);
      } catch (err) {
        logError(ERROR_PREFIXES.photoDelete, err);
      }
    }
    setPhotos(prev => prev.filter(p => p !== uri));
  }, []);

  const finalizePhotos = useCallback(async () => {
    createdPhotos.current.clear();
    initialPhotoSet.current = new Set(photosRef.current);
  }, []);

  return { photos, handleTakePhoto, handlePickFromGallery, handleRemovePhoto, finalizePhotos };
}
