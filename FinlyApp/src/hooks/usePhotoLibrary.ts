import { useCallback, useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { getBackupBaseBytes, transactionRepository } from '../database';
import { listStoredPhotoFiles } from '../utils/photoStorage';
import { isWeb } from '../utils/platform';
import type { PhotoLibrary } from '../utils/photoLibrary';
import { buildPhotoLibrary } from '../utils/photoLibraryBuild';
import { ERROR_PREFIXES, logError } from '../utils/errors';

interface PhotoLibraryState {
  library: PhotoLibrary | null;
  loading: boolean;
  error: boolean;
}

/** Loads every transaction's photos, category groups, stored/unlinked totals and backup estimate. */
export function usePhotoLibrary() {
  const { categories, transactionsVersion, loading: appLoading } = useApp();
  const [state, setState] = useState<PhotoLibraryState>({ library: null, loading: true, error: false });
  const loadSeq = useRef(0);

  const load = useCallback(async () => {
    const seq = loadSeq.current + 1;
    loadSeq.current = seq;
    try {
      const [transactions, baseBytes] = await Promise.all([
        transactionRepository.listWithPhotos(),
        getBackupBaseBytes(),
      ]);
      if (seq !== loadSeq.current) return;
      const library = buildPhotoLibrary({
        transactions,
        categories,
        files: listStoredPhotoFiles(),
        web: isWeb,
        baseBytes,
      });
      setState({ library, loading: false, error: false });
    } catch (error) {
      if (seq !== loadSeq.current) return;
      logError(ERROR_PREFIXES.photosLoad, error);
      setState(current => ({ ...current, loading: false, error: true }));
    }
  }, [categories]);

  useEffect(() => {
    if (appLoading) return;
    void load();
  }, [appLoading, load, transactionsVersion]);

  useEffect(() => () => {
    // Invalidate an in-flight load so it cannot update state after unmount.
    loadSeq.current += 1;
  }, []);

  return { ...state, reload: load };
}
