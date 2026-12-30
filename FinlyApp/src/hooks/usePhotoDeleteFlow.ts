import { useCallback, useState } from 'react';
import { useApp } from '../context/AppContext';
import { transactionRepository } from '../database';
import { useBusyGuard } from './useBusyGuard';
import { PHOTO_CONFIRM, type PhotoConfirm } from '../constants/types';
import { ERROR_PREFIXES, logError, showErrorAlert } from '../utils/errors';

interface Options {
  selectedUris: string[];
  missingUris: string[];
  onDone: () => void;
  onReload: () => Promise<void>;
}

/** Confirmation and delete/cleanup workflow for selected and missing photo references. */
export function usePhotoDeleteFlow({ selectedUris, missingUris, onDone, onReload }: Options) {
  const { refresh } = useApp();
  const [confirm, setConfirm] = useState<PhotoConfirm | null>(null);
  const { busy, run } = useBusyGuard();

  const openDeleteConfirm = useCallback(() => setConfirm(PHOTO_CONFIRM.delete), []);
  const openMissingConfirm = useCallback(() => setConfirm(PHOTO_CONFIRM.missing), []);
  const closeConfirm = useCallback(() => setConfirm(null), []);

  const acceptDelete = useCallback(async () => {
    if (confirm === null) return;
    const deleting = confirm === PHOTO_CONFIRM.delete;
    const targets = deleting ? selectedUris : missingUris;
    if (targets.length === 0) {
      setConfirm(null);
      return;
    }
    await run(async () => {
      try {
        await transactionRepository.removePhotoUris(targets, { deleteFiles: deleting });
        setConfirm(null);
        onDone();
        refresh();
        await onReload();
      } catch (error) {
        logError(ERROR_PREFIXES.photosDelete, error);
        setConfirm(null);
        showErrorAlert();
      }
    });
  }, [confirm, selectedUris, missingUris, onDone, refresh, onReload, run]);

  return {
    confirm,
    busy,
    openDeleteConfirm,
    openMissingConfirm,
    closeConfirm,
    acceptDelete,
  };
}
