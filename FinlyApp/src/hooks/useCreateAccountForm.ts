import { useState } from 'react';
import { Keyboard } from 'react-native';
import { useApp } from '../context/AppContext';
import { accountRepository } from '../database';
import { USER_ID, type NavigationProp } from '../constants/types';
import { t, getDefaultAccountIdByName, getDefaultEnglishAccountName } from '../i18n';
import { getIconColorHintText } from '../utils/formHints';
import { parseAmountValue } from '../utils/amountInput';
import { ERROR_PREFIXES, runWithErrorAlert } from '../utils/errors';
import { useColorSelection } from './useColorSelection';
import { useDeferredRefresh } from './useDeferredRefresh';
import { useBusyGuard } from './useBusyGuard';
import { useNameDuplicateCheck } from './useNameDuplicateCheck';

interface Params {
  navigation: NavigationProp<'CreateAccount'>;
}

/** Form state, validation and create persistence for CreateAccountScreen. */
export function useCreateAccountForm({ navigation }: Params) {
  const { refreshAccounts } = useApp();
  const labels = t();

  const deferredRefreshAccounts = useDeferredRefresh(refreshAccounts);
  const { busy, run } = useBusyGuard();

  const [name, setName] = useState('');
  const [selectedIcon, setSelectedIcon] = useState<string | null>(null);
  const [description, setDescription] = useState('');
  const [initialBalanceRaw, setInitialBalanceRaw] = useState('');
  const { selectedColor, customColor, handleColorSelect } = useColorSelection();

  const { nameError, checkingName, handleNameChange: checkNameChange } = useNameDuplicateCheck({
    existsByName: (value, excludeId) => accountRepository.existsByName(USER_ID, value, excludeId),
    resolveDefaultEnglishName: (value) => {
      const defaultId = getDefaultAccountIdByName(value);
      return defaultId !== null ? getDefaultEnglishAccountName(defaultId) : null;
    },
    duplicateErrorKey: labels.create_account_error_duplicate,
    checkErrorKey: labels.error_generic,
  });

  const initialBalanceError = initialBalanceRaw.length > 0 && initialBalanceRaw !== '-' && parseAmountValue(initialBalanceRaw) === null;

  const canCreate = name.trim().length > 0 && !nameError && !checkingName && selectedIcon !== null && selectedColor !== null && initialBalanceError === false;

  const hintText = getIconColorHintText(
    name,
    nameError,
    selectedIcon,
    selectedColor,
    {
      empty: labels.create_account_error_empty,
      iconColor: labels.create_account_error_icon_color,
      icon: labels.create_account_error_icon,
      color: labels.create_account_error_color,
    },
  );

  const handleNameChange = (value: string) => {
    checkNameChange(value, setName);
  };

  const handleCreate = async () => {
    Keyboard.dismiss();
    if (!canCreate || selectedIcon === null || selectedColor === null) return;
    await run(async () => {
      await runWithErrorAlert(async () => {
        await accountRepository.create({
          user_id: USER_ID,
          name: name.trim(),
          icon: selectedIcon,
          color: selectedColor,
          initial_balance: parseAmountValue(initialBalanceRaw) ?? 0,
          description: description.trim(),
        });
        navigation.goBack();
        deferredRefreshAccounts();
      }, ERROR_PREFIXES.accountCreate);
    });
  };

  return {
    name,
    selectedIcon,
    selectedColor,
    customColor,
    description,
    initialBalanceRaw,
    nameError,
    canCreate,
    hintText,
    busy,
    handleNameChange,
    handleSelectIcon: setSelectedIcon,
    handleColorSelect,
    handleDescriptionChange: setDescription,
    handleInitialBalanceChange: setInitialBalanceRaw,
    handleCreate,
  };
}
