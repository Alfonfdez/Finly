import { useState } from 'react';
import { useConfig } from '../context/ConfigContext';
import { useApp } from '../context/AppContext';
import { useBackupExport } from './useBackupExport';
import { useBackupImport } from './useBackupImport';
import { useDataResets } from './useDataResets';
import { DATA_SCREEN_ACTIONS, type DataScreenAction } from './dataScreenAction';

export function useDataScreenActions() {
  const { updateConfig } = useConfig();
  const { resetAll, setDataRefreshing } = useApp();

  const [pendingAction, setPendingAction] = useState<DataScreenAction | null>(null);

  const { handleExport } = useBackupExport();
  const {
    importModalVisible,
    handlePickImport,
    handleConfirmImport,
    handleCancelImport,
  } = useBackupImport({
    pendingAction,
    setPendingAction,
    setDataRefreshing,
    updateConfig,
    resetAll,
  });
  const {
    deleteTransactionsConfirm,
    deleteAllConfirm,
    factoryResetConfirm,
    handleDeleteTransactions,
    handleDeleteAll,
    handleFactoryReset,
  } = useDataResets({
    pendingAction,
    setPendingAction,
    setDataRefreshing,
    updateConfig,
    resetAll,
  });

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
    importBusy: pendingAction === DATA_SCREEN_ACTIONS.import,
    transactionsBusy: pendingAction === DATA_SCREEN_ACTIONS.transactions,
    deleteAllBusy: pendingAction === DATA_SCREEN_ACTIONS.all,
    factoryBusy: pendingAction === DATA_SCREEN_ACTIONS.factory,
  };
}
