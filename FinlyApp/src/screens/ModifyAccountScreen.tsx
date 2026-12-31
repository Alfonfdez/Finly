import { View, StyleSheet, ActivityIndicator } from 'react-native';
import ScreenShell from '../components/ScreenShell';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import { useConfig } from '../context/ConfigContext';
import { useApp } from '../context/AppContext';
import { useFocusLoad } from '../hooks/useFocusLoad';
import { useDeferredRefresh } from '../hooks/useDeferredRefresh';
import { useBusyGuard } from '../hooks/useBusyGuard';
import { useModifyAccountForm } from '../hooks/useModifyAccountForm';
import { useAccountDeleteFlow } from '../hooks/useAccountDeleteFlow';
import { t, getDisplayAccountName } from '../i18n';
import { accountRepository } from '../database';
import type { Account } from '../database/types';
import type { RootStackParamList, NavigationProp, IconName } from '../constants/types';
import { ACCOUNT_ICONS } from '../constants/accountIcons';
import DeleteConfirmationModal from '../components/DeleteConfirmationModal';
import EmptyState from '../components/EmptyState';
import LoadErrorState from '../components/LoadErrorState';
import AccountForm from '../components/AccountForm';
import ModalEntitySubject from '../components/ModalEntitySubject';
import { BADGE_KINDS, badgeShapeFor } from '../utils/badgeShape';

type ModifyAccountRouteProp = RouteProp<RootStackParamList, 'ModifyAccount'>;

export default function ModifyAccountScreen() {
  const { activeColors: c, config, updateConfig } = useConfig();
  const { accounts, refreshAccounts } = useApp();
  const labels = t();
  const navigation = useNavigation<NavigationProp<'ModifyAccount'>>();
  const route = useRoute<ModifyAccountRouteProp>();
  const { accountId } = route.params;

  const deferredRefreshAccounts = useDeferredRefresh(refreshAccounts);
  const { busy, run } = useBusyGuard();

  const {
    data: account, loading, error, retry,
  } = useFocusLoad(
    () => accountRepository.getById(accountId),
    null as Account | null,
  );

  const form = useModifyAccountForm({
    account,
    accountId,
    navigation,
    run,
    deferredRefreshAccounts,
  });
  const deletion = useAccountDeleteFlow({
    accountId,
    accounts,
    config,
    updateConfig,
    navigation,
    deferredRefreshAccounts,
  });

  if (error && !loading) {
    return (
      <ScreenShell>
        <LoadErrorState onRetry={retry} />
      </ScreenShell>
    );
  }

  if (loading && !account) {
    return (
      <ScreenShell>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color={c.primary} />
        </View>
      </ScreenShell>
    );
  }

  if (!account) {
    return (
      <ScreenShell>
        <EmptyState message={labels.accounts_empty} />
      </ScreenShell>
    );
  }

  return (
    <>
      <ScreenShell>
        <View style={styles.content}>
          <AccountForm
            nameLabel={labels.form_name}
            namePlaceholder={labels.modify_account_name}
            nameDisabled={form.isTotal}
            name={form.name}
            onNameChange={form.handleNameChange}
            nameError={form.nameError}
            nameEmptyError={labels.create_account_error_empty}
            icons={ACCOUNT_ICONS}
            iconShape={config.accountIconShape}
            symbolTitle={labels.create_account_symbols}
            colorTitle={labels.create_account_color}
            selectedIcon={form.selectedIcon}
            onSelectIcon={form.handleSelectIcon}
            selectedColor={form.selectedColor}
            customColor={form.customColor}
            onSelectColor={form.handleSelectColor}
            showInitialBalance={!form.isTotal}
            initialBalanceLabel={labels.modify_account_initial_balance}
            initialBalanceA11yLabel={labels.a11y_initial_balance}
            initialBalanceRaw={form.initialBalanceRaw}
            onInitialBalanceChange={form.handleInitialBalanceChange}
            noteLabel={labels.modify_account_note}
            description={form.description}
            onDescriptionChange={form.handleDescriptionChange}
            hintText={form.hintText}
            submitLabel={labels.modify_account_save}
            isSubmitDisabled={!form.canSave || busy}
            onSubmit={form.handleSave}
            deleteLabel={form.isTotal ? undefined : labels.delete}
            onDeletePress={form.isTotal ? undefined : deletion.openDeleteModal}
            deleteDisabled={deletion.isLastAccount || deletion.deleting}
            deleteLastHint={deletion.isLastAccount ? labels.modify_account_delete_last : null}
          />
        </View>
      </ScreenShell>

      <DeleteConfirmationModal
        visible={deletion.deleteModalVisible}
        title={labels.accounts_bulk_delete_confirm_title(1)}
        subject={(
          <ModalEntitySubject
            name={getDisplayAccountName(account)}
            icon={account.icon as IconName}
            color={account.color}
            shape={badgeShapeFor(config, BADGE_KINDS.account)}
          />
        )}
        message={labels.modify_account_delete_confirm_message}
        onConfirm={deletion.confirmDelete}
        onCancel={deletion.closeDeleteModal}
        busy={deletion.deleting}
      />
    </>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
  },
});
