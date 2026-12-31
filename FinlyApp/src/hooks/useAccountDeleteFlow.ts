import { accountRepository } from '../database';
import { sanitizeDefaultAccounts } from '../database/configDefaults';
import { isTotalAccount } from '../database/helpers';
import { ERROR_PREFIXES } from '../utils/errors';
import type { Config , Account } from '../database/types';
import type { NavigationProp } from '../constants/types';
import { useDeleteConfirmation } from './useDeleteConfirmation';

interface Params {
  accountId: number;
  accounts: Account[];
  config: Config;
  updateConfig: (partial: Partial<Config>) => unknown;
  navigation: NavigationProp<'ModifyAccount'>;
  deferredRefreshAccounts: () => void;
}

export function useAccountDeleteFlow({
  accountId,
  accounts,
  config,
  updateConfig,
  navigation,
  deferredRefreshAccounts,
}: Params) {
  const {
    visible: deleteModalVisible, busy: deleting, open: openDeleteModal,
    close: closeDeleteModal, confirm: confirmDelete,
  } = useDeleteConfirmation({
    deleteFn: async () => {
      await accountRepository.delete(accountId);

      const remaining = accounts.filter(a => a.id !== accountId);
      const updates = sanitizeDefaultAccounts(config, remaining);
      if (Object.keys(updates).length > 0) {
        updateConfig(updates);
      }
    },
    onSuccess: async () => {
      navigation.goBack();
      deferredRefreshAccounts();
    },
    errorPrefix: ERROR_PREFIXES.accountDelete,
  });

  const isLastAccount = accounts.filter(a => !isTotalAccount(a)).length <= 1;

  return {
    deleteModalVisible,
    deleting,
    openDeleteModal,
    closeDeleteModal,
    confirmDelete,
    isLastAccount,
  };
}
