import { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { Keyboard } from 'react-native';
import { t, getDefaultCategoryName, getDisplayCategoryName, getDefaultEnglishName, getDefaultCategoryIdByName } from '../i18n';
import { categoryRepository } from '../database';
import { USER_ID, type NavigationProp } from '../constants/types';
import { ERROR_PREFIXES, runWithErrorAlert } from '../utils/errors';
import { useColorSelection } from './useColorSelection';
import { useIsDirty } from './useIsDirty';
import { useNameDuplicateCheck } from './useNameDuplicateCheck';
import { useBusyGuard } from './useBusyGuard';
import { QUICK_COLORS } from '../constants/colors';
import type { Category } from '../database/types';

interface Params {
  category: Category | undefined;
  categoryId: number;
  navigation: NavigationProp<'ModifyCategory'>;
  run: ReturnType<typeof useBusyGuard>['run'];
  deferredRefreshCategories: () => void;
}

export function useModifyCategoryForm({
  category,
  categoryId,
  navigation,
  run,
  deferredRefreshCategories,
}: Params) {
  const labels = t();

  const [name, setName] = useState('');
  const [nameTouched, setNameTouched] = useState(false);
  const [selectedIcon, setSelectedIcon] = useState<string | null>(null);
  const userEditedRef = useRef(false);
  const markEdited = useCallback(() => { userEditedRef.current = true; }, []);
  const { selectedColor, customColor, setSelectedColor, setCustomColor, handleColorSelect } = useColorSelection();

  useEffect(() => {
    if (category && !userEditedRef.current) {
      setName(getDisplayCategoryName(category));
      setSelectedIcon(category.icon);
      setSelectedColor(category.color);
      if (!QUICK_COLORS.includes(category.color)) {
        setCustomColor(category.color);
      }
    }
  }, [category, setCustomColor, setSelectedColor]);

  const { nameError, checkingName, handleNameChange } = useNameDuplicateCheck({
    existsByName: (value, excludeId) => categoryRepository.existsByName(USER_ID, value, excludeId),
    resolveDefaultEnglishName: (value) => {
      const defaultId = getDefaultCategoryIdByName(value);
      return defaultId !== null ? getDefaultEnglishName(defaultId) : null;
    },
    duplicateErrorKey: labels.create_cat_error_name_duplicate,
    checkErrorKey: labels.error_generic,
    excludeId: categoryId,
  });

  const handleNameChangeLocal = (value: string) => {
    markEdited();
    setNameTouched(true);
    handleNameChange(value, setName);
  };

  const validationError = name.trim().length === 0 ? labels.create_cat_error_name_empty : nameError;

  /** The values the form opened with; a refetch must not move the baseline. */
  const baseline = useMemo(() => (category ? {
    name: getDisplayCategoryName(category).trim(),
    icon: category.icon,
    color: category.color,
  } : null), [category]);

  const { isDirty, resetBaseline } = useIsDirty(baseline, {
    name: name.trim(),
    icon: selectedIcon,
    color: selectedColor,
  });

  useEffect(() => {
    if (!category || userEditedRef.current) return;
    resetBaseline(baseline);
  }, [category, baseline, resetBaseline]);

  const canSave = name.trim().length > 0 && !nameError && !checkingName && isDirty;

  const handleSelectIcon = useCallback((icon: string) => {
    markEdited();
    setSelectedIcon(icon);
  }, [markEdited]);

  const handleSelectColor = useCallback((color: string) => {
    markEdited();
    handleColorSelect(color);
  }, [markEdited, handleColorSelect]);

  const handleSave = async () => {
    Keyboard.dismiss();
    if (!canSave || !category) return;
    if (selectedIcon === null || selectedColor === null) return;
    // Still showing the localized default? Persist the canonical English name so the
    // category keeps following the app language (same rule as the account screen).
    const trimmedName = name.trim();
    const englishDefault = getDefaultEnglishName(category.id);
    const localizedDefault = getDefaultCategoryName(category.id);
    const finalName = englishDefault && trimmedName === localizedDefault ? englishDefault : trimmedName;
    await run(async () => {
      await runWithErrorAlert(async () => {
        await categoryRepository.update(categoryId, {
          name: finalName,
          icon: selectedIcon,
          color: selectedColor,
        });
        navigation.goBack();
        deferredRefreshCategories();
      }, ERROR_PREFIXES.categoryUpdate);
    });
  };

  return {
    name,
    nameTouched,
    setNameTouched,
    selectedIcon,
    selectedColor,
    customColor,
    handleNameChangeLocal,
    handleSelectIcon,
    handleSelectColor,
    validationError,
    canSave,
    handleSave,
  };
}
