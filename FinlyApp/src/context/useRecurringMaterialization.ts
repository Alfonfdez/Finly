import { useEffect } from 'react';
import { AppState as RNAppState } from 'react-native';
import { materializeDueRecurring } from '../database/recurringService';
import { ERROR_PREFIXES, logError } from '../utils/errors';

/**
 * Materializes due recurring occurrences when the app returns to the foreground
 * and when it stays open across midnight, calling `onMaterialized` after each run.
 */
export function useRecurringMaterialization(onMaterialized: () => void) {
  useEffect(() => {
    const subscription = RNAppState.addEventListener('change', state => {
      if (state !== 'active') return;
      materializeDueRecurring()
        .then(onMaterialized)
        .catch(error => logError(ERROR_PREFIXES.recurringMaterialize, error));
    });
    return () => subscription.remove();
  }, [onMaterialized]);

  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setTimeout>;
    const schedule = () => {
      if (!active) return;
      const now = new Date();
      const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 1, 0);
      timer = setTimeout(() => {
        materializeDueRecurring()
          .then(onMaterialized)
          .catch(error => logError(ERROR_PREFIXES.recurringMaterialize, error))
          .finally(() => { if (active) schedule(); });
      }, nextMidnight.getTime() - now.getTime());
    };
    schedule();
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [onMaterialized]);
}
