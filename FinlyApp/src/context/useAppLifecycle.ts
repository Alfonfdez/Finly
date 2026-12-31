import { useCallback, useEffect, useRef, useState } from 'react';
import { autoMergeDuplicatePhotos } from '../database';
import { useRecurringMaterialization } from './useRecurringMaterialization';

/** Provider-level transaction version, refresh signal and data-refreshing flag. */
export function useAppLifecycle() {
  const [transactionsVersion, setTransactionsVersion] = useState(0);
  const [dataRefreshing, setDataRefreshing] = useState(false);
  const refresh = useCallback(() => {
    setTransactionsVersion(v => v + 1);
  }, []);

  useRecurringMaterialization(refresh);

  return { transactionsVersion, dataRefreshing, setDataRefreshing, refresh };
}

/**
 * One-shot startup work that must wait until the reference data finished loading:
 * collapse legacy duplicate photo copies and ask consumers to reload when files merged.
 */
export function useAppPostLoadEffects(loading: boolean, refresh: () => void) {
  const dedupeStarted = useRef(false);

  useEffect(() => {
    if (loading || dedupeStarted.current) return undefined;
    dedupeStarted.current = true;
    let active = true;
    void (async () => {
      const result = await autoMergeDuplicatePhotos();
      if (active && result.files > 0) refresh();
    })();
    return () => {
      active = false;
    };
  }, [loading, refresh]);
}
