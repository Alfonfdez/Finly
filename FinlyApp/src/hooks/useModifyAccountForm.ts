import { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { Keyboard } from 'react-native';
import {
  t,
  getDisplayAccountName,
  getDefaultEnglishAccountName,
  getAccountName,
  getDefaultAccountIdByName,
  getDisplayAccountDescription,
  getDefaultEnglishAccountDescription,
  getAccountDescription,
} from '../i18n';
import { accountRepository } from '../database';
import { isTotalAccount } from '../database/helpers';
import { USER_ID, type NavigationProp } from '../constants/types';
import { QUICK_COLORS } from '../constants/colors';
import { ERROR_PREFIXES, runWithErrorAlert } from '../utils/errors';
import { parseAmountValue } from '../utils/amountInput';
import { getNameHintText } from '../utils/formHints';
import { useColorSelection } from './useColorSelection';
import { useIsDirty } from './useIsDirty';
import { useNameDuplicateCheck } from './useNameDuplicateCheck';
import { useBusyGuard } from './useBusyGuard';
import type { Account } from '../database/types';

interface Params {
  account: Account | null | undefined;
  accountId: number;
  navigation: NavigationProp<'ModifyAccount'>;
  run: ReturnType<typeof useBusyGuard>['run'];
  deferredRefreshAccounts: () => void;
}

export function useModifyAccountForm({
  account,
  accountId,
  navigation,
  run,
  deferredRefreshAccounts,
}: Params) {
  const labels = t();

  const [name, setName] = useState('');
  const [selectedIcon, setSelectedIcon] = useState<string | null>(null);
  const [description, setDescription] = useState('');
  const [initialBalanceRaw, setInitialBalanceRaw] = useState('');
  const { selectedColor, customColor, setSelectedColor, setCustomColor, handleColorSelect } = useColorSelection();
  // The account is refetched on focus; once the user has touched anything that
  // refetch must not overwrite their input.
  const userEditedRef = useRef(false);
  const markEdited = useCallback(() => { userEditedRef.current = true; }, []);

  useEffect(() => {
    if (!account || userEditedRef.current) return;
    setName(getDisplayAccountName(account));
    setSelectedIcon(account.icon);
    setSelectedColor(account.color);
    setDescription(getDisplayAccountDescription(account));
    setInitialBalanceRaw(String(account.initial_balance ?? 0));
    if (!QUICK_COLORS.includes(account.color)) {
      setCustomColor(account.color);
    }
  }, [account, setCustomColor, setSelectedColor]);

  const { nameError, checkingName, handleNameChange: checkNameChange } = useNameDuplicateCheck({
    existsByName: (value, excludeId) => accountRepository.existsByName(USER_ID, value, excludeId),
    resolveDefaultEnglishName: (value) => {
      const defaultId = getDefaultAccountIdByName(value);
      return defaultId !== null ? getDefaultEnglishAccountName(defaultId) : null;
    },
    duplicateErrorKey: labels.create_account_error_duplicate,
    checkErrorKey: labels.error_generic,
    excludeId: accountId,
  });

  const isTotal = account ? isTotalAccount(account) : false;
  const initialBalanceError = initialBalanceRaw.length > 0 && initialBalanceRaw !== '-' && parseAmountValue(initialBalanceRaw) === null;

  /** The values the form opened with; a re-focus refetch must not move the baseline. */
  const baseline = useMemo(() => (account ? {
    name: getDisplayAccountName(account).trim(),
    icon: account.icon,
    color: account.color,
    description: getDisplayAccountDescription(account).trim(),
    balance: account.initial_balance ?? 0,
  } : null), [account]);

  const { isDirty, resetBaseline } = useIsDirty(baseline, {
    name: name.trim(),
    icon: selectedIcon,
    color: selectedColor,
    description: description.trim(),
    balance: parseAmountValue(initialBalanceRaw) ?? 0,
  });

  useEffect(() => {
    if (!account || userEditedRef.current) return;
    resetBaseline(baseline);
  }, [account, baseline, resetBaseline]);

  const canSave = (isTotal
    ? !checkingName
    : name.trim().length > 0 && !nameError && !checkingName && initialBalanceError === false) && isDirty;

  const hintText = getNameHintText(name, nameError, labels.create_account_error_empty);

  const handleNameChange = useCallback((value: string) => {
    markEdited();
    checkNameChange(value, setName);
  }, [markEdited, checkNameChange]);

  const handleSelectIcon = useCallback((icon: string) => {
    markEdited();
    setSelectedIcon(icon);
  }, [markEdited]);

  const handleSelectColor = useCallback((color: string) => {
    markEdited();
    handleColorSelect(color);
  }, [markEdited, handleColorSelect]);

  const handleInitialBalanceChange = useCallback((value: string) => {
    markEdited();
    setInitialBalanceRaw(value);
  }, [markEdited]);

  const handleDescriptionChange = useCallback((value: string) => {
    markEdited();
    setDescription(value);
  }, [markEdited]);

  const handleSave = async () => {
    Keyboard.dismiss();
    if (!canSave || !account) return;
    if (selectedIcon === null || selectedColor === null) return;
    const trimmedDescription = description.trim();
    const englishDescDefault = getDefaultEnglishAccountDescription(account.id);
    const displayDescDefault = getAccountDescription(account.id);
    const updateData: { icon: string; color: string; description: string; name?: string; initial_balance?: number } = {
      icon: selectedIcon,
      color: selectedColor,
      description: englishDescDefault && trimmedDescription === displayDescDefault ? englishDescDefault : trimmedDescription,
    };
    if (!isTotal) {
      const trimmedName = name.trim();
      const englishDefault = getDefaultEnglishAccountName(account.id);
      const displayDefault = getAccountName(account.id);
      updateData.name = englishDefault && trimmedName === displayDefault ? englishDefault : trimmedName;
      updateData.initial_balance = parseAmountValue(initialBalanceRaw) ?? 0;
    }
    await run(async () => {
      await runWithErrorAlert(async () => {
        await accountRepository.update(accountId, updateData);
        navigation.goBack();
        deferredRefreshAccounts();
      }, ERROR_PREFIXES.accountUpdate);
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
    isTotal,
    canSave,
    hintText,
    handleNameChange,
    handleSelectIcon,
    handleSelectColor,
    handleInitialBalanceChange,
    handleDescriptionChange,
    handleSave,
  };
}
