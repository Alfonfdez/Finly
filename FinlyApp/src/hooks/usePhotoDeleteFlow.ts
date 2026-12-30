import { useCallback, useState } from 'react';
import { useApp } from '../context/AppContext';
import { transactionRepository } from '../database';
import { useBusyGuard } from './useBusyGuard';
import { PHOTO_CONFIRM, PHOTO_DELETE_TARGET_KINDS, type PhotoConfirm } from '../constants/types';
import { resolvePhotoDeleteTargets } from '../utils/photoDeleteTargets';
import type { PhotoRef } from '../utils/photoQueries';
import { ERROR_PREFIXES, logError, showErrorAlert } from '../utils/errors';

interface Options {
  selectedIds: ReadonlySet<string>;
  refsByKey: ReadonlyMap<string, PhotoRef>;
  missingUris: string[];
  onDone: () => void;
  onReload: () => Promise<void>;
}

/** Confirmation and delete/cleanup workflow for selected and missing photo references. */
export function usePhotoDeleteFlow({ selectedIds, refsByKey, missingUris, onDone, onReload }: Options) {
  const { refresh } = useApp();
  const [confirm, setConfirm] = useState<PhotoConfirm | null>(null);
  const { busy, run } = useBusyGuard();

  const openDeleteConfirm = useCallback(() => setConfirm(PHOTO_CONFIRM.delete), []);
  const openMissingConfirm = useCallback(() => setConfirm(PHOTO_CONFIRM.missing), []);
  const closeConfirm = useCallback(() => setConfirm(null), []);

  const acceptDelete = useCallback(async () => {
    if (confirm === null) return;
    const target = resolvePhotoDeleteTargets({ confirm, selectedIds, refsByKey, missingUris });
    if (target.kind === PHOTO_DELETE_TARGET_KINDS.empty) {
      setConfirm(null);
      return;
    }
    await run(async () => {
      try {
        if (target.kind === PHOTO_DELETE_TARGET_KINDS.refs) {
          await transactionRepository.removePhotoRefs(target.refs);
        } else {
          await transactionRepository.removePhotoUris(target.uris, { deleteFiles: false });
        }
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
  }, [confirm, selectedIds, refsByKey, missingUris, onDone, refresh, onReload, run]);

  return {
    confirm,
    busy,
    openDeleteConfirm,
    openMissingConfirm,
    closeConfirm,
    acceptDelete,
  };
}
