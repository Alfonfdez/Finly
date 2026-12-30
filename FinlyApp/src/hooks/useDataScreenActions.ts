import { useState } from 'react';
import { Alert } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { useApp } from '../context/AppContext';
import { t } from '../i18n';
import { isAndroidPlatform } from '../utils/platform';
import {
  transactionRepository,
  configRepository,
  exportBackup,
  importBackup,
  BackupValidationError,
  BACKUP_VALIDATION_CODES,
} from '../database';
import { clearDataKeepSettingsWithCleanup, resetDatabaseWithCleanup } from '../database/maintenance';
import { saveBackupFile, pickBackupFile, saveBackupToDownloads } from '../utils/backupIO';
import { ERROR_PREFIXES, alertError, alertInfo, BackupTooLargeError, logError } from '../utils/errors';
import { BACKUP_ERRORS } from '../constants/backup';
import { ShareResult } from '../constants/shareResult';
import { useTwoStepConfirmation } from './useTwoStepConfirmation';

const PENDING_DATA_ACTIONS = {
  transactions: 'transactions',
  all: 'all',
  factory: 'factory',
  import: 'import',
} as const;

type PendingDataAction = keyof typeof PENDING_DATA_ACTIONS | null;

export function useDataScreenActions() {
  const { updateConfig } = useConfig();
  const { resetAll, setDataRefreshing } = useApp();
  const labels = t();

  const [importModalVisible, setImportModalVisible] = useState(false);
  const [pendingImport, setPendingImport] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<PendingDataAction>(null);
  const deleteTransactionsConfirm = useTwoStepConfirmation({ canClose: pendingAction === null });
  const deleteAllConfirm = useTwoStepConfirmation({ canClose: pendingAction === null });
  const factoryResetConfirm = useTwoStepConfirmation({ canClose: pendingAction === null });

  const runShareFlow = async (json: string) => {
    const result = await saveBackupFile(json);
    if (result === ShareResult.SAVED) {
      alertInfo(labels.settings_export_success_title, labels.settings_export_success_message);
    }
  };

  const handleExport = async () => {
    try {
      const json = await exportBackup();
      if (isAndroidPlatform()) {
        const savedToDownloads = await saveBackupToDownloads(json);
        if (!savedToDownloads) {
          await runShareFlow(json);
          return;
        }
        Alert.alert(labels.settings_export_downloaded_title, labels.settings_export_downloaded_message, [
          {
            text: labels.settings_export_share_action,
            onPress: () => {
              runShareFlow(json).catch((error) => {
                logError(ERROR_PREFIXES.backupShare, error);
                alertError(labels.settings_export_error_title, labels.settings_export_error_message);
              });
            },
          },
          { text: labels.settings_export_done_action },
        ]);
        return;
      }
      await runShareFlow(json);
    } catch (error) {
      if (error instanceof BackupTooLargeError) {
        alertError(labels.settings_export_too_large_title, labels.settings_export_too_large_message);
        return;
      }
      logError(ERROR_PREFIXES.backupExport, error);
      alertError(labels.settings_export_error_title, labels.settings_export_error_message);
    }
  };

  const handlePickImport = async () => {
    try {
      const json = await pickBackupFile();
      if (json === null) return;
      setPendingImport(json);
      setImportModalVisible(true);
    } catch (error) {
      logError(ERROR_PREFIXES.backupRead, error);
      if (error instanceof BackupValidationError) {
        if (error.code === BACKUP_VALIDATION_CODES.tooLarge) {
          alertError(labels.settings_import_too_large_title, labels.settings_import_too_large_message);
        } else {
          alertError(labels.settings_import_invalid_title, labels.settings_import_invalid_message);
        }
      } else {
        alertError(labels.settings_import_error_title, labels.settings_import_error_message);
      }
    }
  };

  const handleConfirmImport = async () => {
    if (pendingImport === null || pendingAction !== null) return;
    setPendingAction(PENDING_DATA_ACTIONS.import);
    setDataRefreshing(true);
    let applied = false;
    let missingPhotos = 0;
    try {
      const result = await importBackup(pendingImport);
      missingPhotos = result.missingPhotos;
      applied = true;
    } catch (error) {
      logError(ERROR_PREFIXES.backupImport, error);
      if (error instanceof BackupValidationError) {
        if (error.code === BACKUP_VALIDATION_CODES.newerVersion) {
          alertError(labels.settings_import_newer_title, labels.settings_import_newer_message);
        } else if (error.code === BACKUP_VALIDATION_CODES.incomplete) {
          alertError(labels.settings_import_incomplete_title, labels.settings_import_incomplete_message);
        } else if (error.code === BACKUP_VALIDATION_CODES.tooLarge) {
          alertError(labels.settings_import_too_large_title, labels.settings_import_too_large_message);
        } else {
          alertError(labels.settings_import_invalid_title, labels.settings_import_invalid_message);
        }
      } else {
        alertError(labels.settings_import_error_title, labels.settings_import_error_message);
      }
    }
    if (applied) {
      try {
        const persistedConfig = await configRepository.get();
        const configSaved = await updateConfig(persistedConfig, { notifyOnError: false });
        const dataRefreshed = await resetAll({ notifyOnError: false });
        if (configSaved === false || dataRefreshed === false) {
          throw new Error(BACKUP_ERRORS.refreshFailed);
        }
        if (missingPhotos > 0) {
          alertInfo(labels.settings_import_success_title, labels.settings_import_photos_missing(missingPhotos));
        } else {
          alertInfo(labels.settings_import_success_title, labels.settings_import_success_message);
        }
      } catch (error) {
        logError(ERROR_PREFIXES.backupImport, error);
        alertError(
          labels.settings_import_refresh_error_title,
          labels.settings_import_refresh_error_message,
        );
      }
    }
    setPendingAction(null);
    setDataRefreshing(false);
    setImportModalVisible(false);
    setPendingImport(null);
  };

  const handleDeleteTransactions = async () => {
    if (pendingAction !== null) return;
    setPendingAction(PENDING_DATA_ACTIONS.transactions);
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
    setPendingAction(PENDING_DATA_ACTIONS.all);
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
    setPendingAction(PENDING_DATA_ACTIONS.factory);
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

  const handleCancelImport = () => {
    if (pendingAction !== null) return;
    setImportModalVisible(false);
    setPendingImport(null);
  };

  return {
    handleExport,
    handlePickImport,
    importModalVisible,
    handleConfirmImport,
    handleCancelImport,
    deleteTransactionsConfirm,
    deleteAllConfirm,
    factoryResetConfirm,
    handleDeleteTransactions,
    handleDeleteAll,
    handleFactoryReset,
    importBusy: pendingAction === PENDING_DATA_ACTIONS.import,
    transactionsBusy: pendingAction === PENDING_DATA_ACTIONS.transactions,
    deleteAllBusy: pendingAction === PENDING_DATA_ACTIONS.all,
    factoryBusy: pendingAction === PENDING_DATA_ACTIONS.factory,
  };
}
