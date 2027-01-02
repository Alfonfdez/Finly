import { useState } from 'react';
import { Keyboard } from 'react-native';
import { useApp } from '../context/AppContext';
import { categoryRepository } from '../database';
import {
  MAX_CATEGORIES_PER_TYPE,
  USER_ID,
  type NavigationProp,
  type TransactionType,
} from '../constants/types';
import { t, getDefaultCategoryIdByName, getDefaultEnglishName } from '../i18n';
import { setPendingCategory } from '../utils/pendingCategory';
import { countCategoriesOfType } from '../utils/categoryUtils';
import { countAtLimit } from '../utils/limits';
import { ERROR_PREFIXES, runWithErrorAlert } from '../utils/errors';
import { getIconColorHintText } from '../utils/formHints';
import { useColorSelection } from './useColorSelection';
import { useDeferredRefresh } from './useDeferredRefresh';
import { useBusyGuard } from './useBusyGuard';
import { useNameDuplicateCheck } from './useNameDuplicateCheck';

interface Params {
  type: TransactionType;
  fromTransaction: boolean;
  navigation: NavigationProp<'CreateCategory'>;
}

/** Form state, validation and create persistence for CreateCategoryScreen. */
export function useCreateCategoryForm({ type, fromTransaction, navigation }: Params) {
  const { refreshCategories, categories } = useApp();
  const labels = t();

  const [name, setName] = useState('');
  const [selectedIcon, setSelectedIcon] = useState<string | null>(null);
  const { selectedColor, customColor, handleColorSelect } = useColorSelection();

  const deferredRefreshCategories = useDeferredRefresh(refreshCategories);
  const { busy, run } = useBusyGuard();

  const { nameError, checkingName, handleNameChange: checkNameChange } = useNameDuplicateCheck({
    existsByName: (value, excludeId) => categoryRepository.existsByName(USER_ID, value, excludeId),
    resolveDefaultEnglishName: (value) => {
      const defaultId = getDefaultCategoryIdByName(value);
      return defaultId !== null ? getDefaultEnglishName(defaultId) : null;
    },
    duplicateErrorKey: labels.create_cat_error_name_duplicate,
    checkErrorKey: labels.error_generic,
  });

  const typeCount = countCategoriesOfType(categories, type);
  const atCategoryLimit = countAtLimit(typeCount, MAX_CATEGORIES_PER_TYPE);

  const canCreate = name.trim().length > 0 && !nameError && !checkingName && selectedIcon !== null && selectedColor !== null && !atCategoryLimit;

  const hintText = getIconColorHintText(
    name,
    nameError,
    selectedIcon,
    selectedColor,
    {
      empty: labels.create_cat_error_name_empty,
      iconColor: labels.create_cat_hint_icon_color,
      icon: labels.create_cat_hint_icon,
      color: labels.create_cat_hint_color,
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
        const created = await categoryRepository.create({
          user_id: USER_ID,
          name: name.trim(),
          icon: selectedIcon,
          color: selectedColor,
          type,
        });
        if (fromTransaction) setPendingCategory(created.id, type);
        navigation.goBack();
        deferredRefreshCategories();
      }, ERROR_PREFIXES.categoryCreate);
    });
  };

  return {
    name,
    nameError,
    selectedIcon,
    selectedColor,
    customColor,
    canCreate,
    atCategoryLimit,
    hintText,
    busy,
    handleNameChange,
    handleSelectIcon: setSelectedIcon,
    handleColorSelect,
    handleCreate,
  };
}
