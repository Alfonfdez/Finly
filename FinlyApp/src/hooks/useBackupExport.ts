import { Alert } from 'react-native';
import { t } from '../i18n';
import { isAndroidPlatform } from '../utils/platform';
import { exportBackup } from '../database';
import { saveBackupFile, saveBackupToDownloads } from '../utils/backupIO';
import { ERROR_PREFIXES, alertError, alertInfo, BackupTooLargeError, logError } from '../utils/errors';
import { ShareResult } from '../constants/shareResult';

export function useBackupExport() {
  const labels = t();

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

  return { handleExport };
}
