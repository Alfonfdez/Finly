import type { Dispatch, SetStateAction } from 'react';
import { t } from '../i18n';
import {
  transactionRepository,
  configRepository,
} from '../database';
import { clearDataKeepSettingsWithCleanup, resetDatabaseWithCleanup } from '../database/maintenance';
import { ERROR_PREFIXES, alertError, logError } from '../utils/errors';
import { DATA_SCREEN_ACTIONS, type DataScreenAction } from './dataScreenAction';
import { useTwoStepConfirmation } from './useTwoStepConfirmation';
import type { Config } from '../database/types';

type UpdateConfig = (partial: Partial<Config>, options?: { notifyOnError?: boolean }) => Promise<boolean>;
type ResetAll = (options?: { notifyOnError?: boolean }) => Promise<boolean>;

interface Params {
  pendingAction: DataScreenAction | null;
  setPendingAction: Dispatch<SetStateAction<DataScreenAction | null>>;
  setDataRefreshing: (refreshing: boolean) => void;
  updateConfig: UpdateConfig;
  resetAll: ResetAll;
}

export function useDataResets({
  pendingAction,
  setPendingAction,
  setDataRefreshing,
  updateConfig,
  resetAll,
}: Params) {
  const labels = t();
  const deleteTransactionsConfirm = useTwoStepConfirmation({ canClose: pendingAction === null });
  const deleteAllConfirm = useTwoStepConfirmation({ canClose: pendingAction === null });
  const factoryResetConfirm = useTwoStepConfirmation({ canClose: pendingAction === null });

  const handleDeleteTransactions = async () => {
    if (pendingAction !== null) return;
    setPendingAction(DATA_SCREEN_ACTIONS.transactions);
    try {
      await transactionRepository.deleteAllTransactions();
      await resetAll();
    } catch (error) {
      logError(ERROR_PREFIXES.transactionsDeleteAll, error);
      alertError(labels.settings_delete_transactions_error_title, labels.settings_delete_transactions_error_message);
    } finally {
      setPendingAction(null);
    }
    deleteTransactionsConfirm.reset();
  };

  const handleDeleteAll = async () => {
    if (pendingAction !== null) return;
    setPendingAction(DATA_SCREEN_ACTIONS.all);
    setDataRefreshing(true);
    try {
      await clearDataKeepSettingsWithCleanup();
      await updateConfig(await configRepository.get());
      await resetAll();
    } catch (error) {
      logError(ERROR_PREFIXES.dataDeleteAll, error);
      alertError(labels.settings_delete_data_error_title, labels.settings_delete_data_error_message);
    } finally {
      setPendingAction(null);
      setDataRefreshing(false);
    }
    deleteAllConfirm.reset();
  };

  const handleFactoryReset = async () => {
    if (pendingAction !== null) return;
    setPendingAction(DATA_SCREEN_ACTIONS.factory);
    setDataRefreshing(true);
    try {
      await resetDatabaseWithCleanup();
      await updateConfig(await configRepository.get());
      await resetAll();
    } catch (error) {
      logError(ERROR_PREFIXES.factoryReset, error);
      alertError(labels.settings_delete_data_error_title, labels.settings_delete_data_error_message);
    } finally {
      setPendingAction(null);
      setDataRefreshing(false);
    }
    factoryResetConfirm.reset();
  };

  return {
    deleteTransactionsConfirm,
    deleteAllConfirm,
    factoryResetConfirm,
    handleDeleteTransactions,
    handleDeleteAll,
    handleFactoryReset,
  };
}
