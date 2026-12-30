import { useCallback, useState } from 'react';
import type { NavigationProp } from '../constants/types';
import type { PhotoEntry, PhotoTransaction } from '../utils/photoLibrary';

export interface ViewerState {
  photos: string[];
  index: number;
}

interface Options {
  navigation: NavigationProp<'Photos'>;
  selectMode: boolean;
  togglePhoto: (uri: string) => void;
}

/** Viewer, missing filter and navigation handlers for the Photos screen. */
export function usePhotoScreenInteractions({ navigation, selectMode, togglePhoto }: Options) {
  const [missingOnly, setMissingOnly] = useState(false);
  const [viewer, setViewer] = useState<ViewerState | null>(null);

  const resetMissingFilter = useCallback(() => setMissingOnly(false), []);
  const toggleMissingFilter = useCallback(() => setMissingOnly(previous => !previous), []);

  const onPhotoPress = useCallback((transaction: PhotoTransaction, photo: PhotoEntry, index: number) => {
    if (photo.missing) return;
    if (selectMode) {
      togglePhoto(photo.uri);
      return;
    }
    setViewer({ photos: transaction.photos.map(entry => entry.uri), index });
  }, [selectMode, togglePhoto]);

  const openCategory = useCallback((categoryId: number) => {
    if (selectMode) return;
    navigation.navigate('Transactions', { categoryId });
  }, [navigation, selectMode]);

  const openTransaction = useCallback((transactionId: number) => {
    if (selectMode) return;
    navigation.navigate('TransactionDetails', { transactionId });
  }, [navigation, selectMode]);

  const closeViewer = useCallback(() => setViewer(null), []);

  return {
    missingOnly,
    toggleMissingFilter,
    resetMissingFilter,
    viewer,
    onPhotoPress,
    openCategory,
    openTransaction,
    closeViewer,
  };
}
