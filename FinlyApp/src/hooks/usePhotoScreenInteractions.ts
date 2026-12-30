import { useCallback, useState } from 'react';
import { ROUTES, type NavigationProp } from '../constants/types';
import type { PhotoEntry, PhotoOwnersTarget, PhotoTransaction } from '../utils/photoLibrary';
import { photoRefKey } from '../utils/photoQueries';

export interface ViewerState {
  photos: string[];
  index: number;
}

interface Options {
  navigation: NavigationProp<'Photos'>;
  selectMode: boolean;
  togglePhoto: (key: string) => void;
}

/** Viewer, owners sheet, missing filter and navigation handlers for the Photos screen. */
export function usePhotoScreenInteractions({ navigation, selectMode, togglePhoto }: Options) {
  const [missingOnly, setMissingOnly] = useState(false);
  const [viewer, setViewer] = useState<ViewerState | null>(null);
  const [ownersFor, setOwnersFor] = useState<PhotoOwnersTarget | null>(null);

  const resetMissingFilter = useCallback(() => setMissingOnly(false), []);
  const toggleMissingFilter = useCallback(() => setMissingOnly(previous => !previous), []);

  const openViewer = useCallback((transaction: PhotoTransaction, index: number) => {
    if (transaction.photos[index]?.missing) return;
    setViewer({ photos: transaction.photos.map(entry => entry.uri), index });
  }, []);

  const onPhotoPress = useCallback((transaction: PhotoTransaction, photo: PhotoEntry, index: number) => {
    if (photo.missing) return;
    if (selectMode) togglePhoto(photoRefKey({ transactionId: transaction.id, uri: photo.uri }));
    else openViewer(transaction, index);
  }, [selectMode, togglePhoto, openViewer]);

  const openCategory = useCallback((categoryId: number) => {
    if (selectMode) return;
    navigation.navigate(ROUTES.transactions, { categoryId });
  }, [navigation, selectMode]);

  const openTransaction = useCallback((transactionId: number) => {
    if (selectMode) return;
    navigation.navigate(ROUTES.transactionDetails, { transactionId });
  }, [navigation, selectMode]);

  const showOwners = useCallback((photo: PhotoEntry, currentTransactionId: number) => {
    setOwnersFor({ photo, currentTransactionId });
  }, []);

  const closeViewer = useCallback(() => setViewer(null), []);
  const closeOwners = useCallback(() => setOwnersFor(null), []);

  const openOwnerTransaction = useCallback((transactionId: number) => {
    closeOwners();
    openTransaction(transactionId);
  }, [closeOwners, openTransaction]);

  return {
    missingOnly,
    toggleMissingFilter,
    resetMissingFilter,
    viewer,
    ownersFor,
    onPhotoPress,
    openCategory,
    openTransaction,
    showOwners,
    closeOwners,
    openOwnerTransaction,
    closeViewer,
  };
}
