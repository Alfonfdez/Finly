import { t } from '../../i18n';
import { ICONS } from '../../constants/icons';
import ConfirmationModal from '../ConfirmationModal';
import DeleteConfirmationModal from '../DeleteConfirmationModal';
import ConfirmWithTextModal from './ConfirmWithTextModal';
import type { useTwoStepConfirmation } from '../../hooks/useTwoStepConfirmation';

interface Props {
  deleteTransactionsConfirm: ReturnType<typeof useTwoStepConfirmation>;
  deleteAllConfirm: ReturnType<typeof useTwoStepConfirmation>;
  factoryResetConfirm: ReturnType<typeof useTwoStepConfirmation>;
  importModalVisible: boolean;
  importBusy: boolean;
  transactionsBusy: boolean;
  deleteAllBusy: boolean;
  factoryBusy: boolean;
  onConfirmImport: () => void;
  onCancelImport: () => void;
  onConfirmDeleteTransactions: () => void;
  onConfirmDeleteAll: () => void;
  onConfirmFactoryReset: () => void;
}

export default function DataActionModals({
  deleteTransactionsConfirm,
  deleteAllConfirm,
  factoryResetConfirm,
  importModalVisible,
  importBusy,
  transactionsBusy,
  deleteAllBusy,
  factoryBusy,
  onConfirmImport,
  onCancelImport,
  onConfirmDeleteTransactions,
  onConfirmDeleteAll,
  onConfirmFactoryReset,
}: Props) {
  const labels = t();

  return (
    <>
      <DeleteConfirmationModal
        visible={deleteTransactionsConfirm.firstVisible}
        title={labels.settings_delete_transactions_confirm_title}
        message={labels.settings_delete_transactions_confirm_message}
        onConfirm={deleteTransactionsConfirm.advance}
        onCancel={deleteTransactionsConfirm.cancelFirst}
      />

      <ConfirmWithTextModal
        visible={deleteTransactionsConfirm.secondVisible}
        title={labels.settings_delete_data_confirm_title2}
        icon={ICONS.trash}
        message={labels.settings_delete_data_confirm_message2}
        confirmLabel={labels.delete}
        cancelLabel={labels.cancel}
        text={deleteTransactionsConfirm.text}
        onTextChange={deleteTransactionsConfirm.setText}
        onConfirm={onConfirmDeleteTransactions}
        onCancel={deleteTransactionsConfirm.cancelSecond}
        busy={transactionsBusy}
      />

      <ConfirmationModal
        visible={importModalVisible}
        title={labels.settings_import_confirm_title}
        icon={ICONS.import}
        message={labels.settings_import_confirm_message}
        confirmLabel={labels.settings_import_confirm}
        cancelLabel={labels.cancel}
        onConfirm={onConfirmImport}
        onCancel={onCancelImport}
        busy={importBusy}
      />

      <ConfirmationModal
        visible={deleteAllConfirm.firstVisible}
        title={labels.settings_delete_data_confirm_title}
        icon={ICONS.warning}
        message={labels.settings_delete_data_confirm_message}
        confirmLabel={labels.settings_delete_all_data_confirm}
        cancelLabel={labels.cancel}
        onConfirm={deleteAllConfirm.advance}
        onCancel={deleteAllConfirm.cancelFirst}
      />

      <ConfirmWithTextModal
        visible={deleteAllConfirm.secondVisible}
        title={labels.settings_delete_data_confirm_title2}
        message={labels.settings_delete_data_confirm_message2}
        confirmLabel={labels.settings_delete_all_data_confirm}
        cancelLabel={labels.cancel}
        text={deleteAllConfirm.text}
        onTextChange={deleteAllConfirm.setText}
        onConfirm={onConfirmDeleteAll}
        onCancel={deleteAllConfirm.cancelSecond}
        busy={deleteAllBusy}
      />

      <ConfirmationModal
        visible={factoryResetConfirm.firstVisible}
        title={labels.settings_factory_reset_confirm_title}
        icon={ICONS.warning}
        message={labels.settings_factory_reset_confirm_message}
        confirmLabel={labels.settings_factory_reset_confirm}
        cancelLabel={labels.cancel}
        onConfirm={factoryResetConfirm.advance}
        onCancel={factoryResetConfirm.cancelFirst}
      />

      <ConfirmWithTextModal
        visible={factoryResetConfirm.secondVisible}
        title={labels.settings_delete_data_confirm_title2}
        message={labels.settings_delete_data_confirm_message2}
        confirmLabel={labels.settings_factory_reset_confirm}
        cancelLabel={labels.cancel}
        text={factoryResetConfirm.text}
        onTextChange={factoryResetConfirm.setText}
        onConfirm={onConfirmFactoryReset}
        onCancel={factoryResetConfirm.cancelSecond}
        busy={factoryBusy}
      />
    </>
  );
}
