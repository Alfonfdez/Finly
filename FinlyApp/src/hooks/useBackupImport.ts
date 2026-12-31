import { useState, type Dispatch, type SetStateAction } from 'react';
import { t } from '../i18n';
import {
  configRepository,
  importBackup,
  BackupValidationError,
  BACKUP_VALIDATION_CODES,
} from '../database';
import { materializeDueRecurring } from '../database/recurringService';
import { pickBackupFile } from '../utils/backupIO';
import { ERROR_PREFIXES, alertError, alertInfo, logError } from '../utils/errors';
import { BACKUP_ERRORS } from '../constants/backup';
import { DATA_SCREEN_ACTIONS, type DataScreenAction } from './dataScreenAction';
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

export function useBackupImport({
  pendingAction,
  setPendingAction,
  setDataRefreshing,
  updateConfig,
  resetAll,
}: Params) {
  const labels = t();

  const [importModalVisible, setImportModalVisible] = useState(false);
  const [pendingImport, setPendingImport] = useState<string | null>(null);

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
    setPendingAction(DATA_SCREEN_ACTIONS.import);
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
        try {
          await materializeDueRecurring();
        } catch (error) {
          logError(ERROR_PREFIXES.recurringMaterialize, error);
        }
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

  const handleCancelImport = () => {
    if (pendingAction !== null) return;
    setImportModalVisible(false);
    setPendingImport(null);
  };

  return {
    importModalVisible,
    handlePickImport,
    handleConfirmImport,
    handleCancelImport,
  };
}
