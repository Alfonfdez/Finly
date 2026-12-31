import { useCallback } from 'react';
import { ERROR_PREFIXES, logError, showErrorAlert } from '../utils/errors';

export interface ResetAllOptions {
  /** Show the generic reset-failure alert. Defaults to true. */
  notifyOnError?: boolean;
}

interface UseAppResetOptions {
  reloadReferenceData: () => Promise<void>;
  resetHomeFilters: () => void;
  clearTransactionWindow: () => void;
  refresh: () => void;
}

/** Reloads reference data after an import/reset and clears the Home window in one action. */
export function useAppReset({
  reloadReferenceData,
  resetHomeFilters,
  clearTransactionWindow,
  refresh,
}: UseAppResetOptions) {
  return useCallback(async (options: ResetAllOptions = {}) => {
    const notifyOnError = options.notifyOnError ?? true;
    try {
      await reloadReferenceData();
      resetHomeFilters();
      clearTransactionWindow();
      refresh();
      return true;
    } catch (error) {
      logError(ERROR_PREFIXES.dataReset, error);
      if (notifyOnError) showErrorAlert();
      return false;
    }
  }, [reloadReferenceData, resetHomeFilters, clearTransactionWindow, refresh]);
}
