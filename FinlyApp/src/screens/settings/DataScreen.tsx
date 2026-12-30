import { ScrollView } from 'react-native';
import ScreenShell from '../../components/ScreenShell';
import { useConfig } from '../../context/ConfigContext';
import { t } from '../../i18n';
import { ICONS } from '../../constants/icons';
import SettingsRow from '../../components/settings/SettingsRow';
import { settingsStyles } from '../../components/settings/settingsStyles';
import DataActionModals from '../../components/settings/DataActionModals';
import { useDataScreenActions } from '../../hooks/useDataScreenActions';

export default function DataScreen() {
  const { activeColors: c } = useConfig();
  const labels = t();
  const {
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
    importBusy,
    transactionsBusy,
    deleteAllBusy,
    factoryBusy,
  } = useDataScreenActions();

  return (
    <ScreenShell>
      <ScrollView
        style={[settingsStyles.container, { backgroundColor: c.background }]}
        contentContainerStyle={settingsStyles.content}
        keyboardShouldPersistTaps="handled"
      >
        <SettingsRow
          icon={ICONS.share}
          iconColor={c.primary}
          label={labels.settings_export_data}
          onPress={handleExport}
        />

        <SettingsRow
          icon={ICONS.download}
          iconColor={c.primary}
          label={labels.settings_import_data}
          onPress={handlePickImport}
        />

        <SettingsRow
          icon={ICONS.trash}
          iconColor={c.red}
          label={labels.settings_delete_all_transactions}
          description={labels.settings_delete_all_transactions_description}
          labelColor={c.red}
          onPress={deleteTransactionsConfirm.open}
        />

        <SettingsRow
          icon={ICONS.warning}
          iconColor={c.red}
          label={labels.settings_delete_all_data}
          description={labels.settings_delete_all_data_description}
          labelColor={c.red}
          onPress={deleteAllConfirm.open}
        />

        <SettingsRow
          icon={ICONS.refresh}
          iconColor={c.red}
          label={labels.settings_factory_reset}
          description={labels.settings_factory_reset_description}
          labelColor={c.red}
          onPress={factoryResetConfirm.open}
        />

        <DataActionModals
          deleteTransactionsConfirm={deleteTransactionsConfirm}
          deleteAllConfirm={deleteAllConfirm}
          factoryResetConfirm={factoryResetConfirm}
          importModalVisible={importModalVisible}
          importBusy={importBusy}
          transactionsBusy={transactionsBusy}
          deleteAllBusy={deleteAllBusy}
          factoryBusy={factoryBusy}
          onConfirmImport={handleConfirmImport}
          onCancelImport={handleCancelImport}
          onConfirmDeleteTransactions={handleDeleteTransactions}
          onConfirmDeleteAll={handleDeleteAll}
          onConfirmFactoryReset={handleFactoryReset}
        />
      </ScrollView>
    </ScreenShell>
  );
}
