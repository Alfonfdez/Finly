import { useEffect, useMemo, useRef, useState } from 'react';
import { Keyboard } from 'react-native';
import { useApp } from '../context/AppContext';
import { tagRepository } from '../database';
import { type NavigationProp, USER_ID } from '../constants/types';
import { t } from '../i18n';
import { ERROR_PREFIXES, runWithErrorAlert } from '../utils/errors';
import { useBusyGuard } from './useBusyGuard';
import { useDeferredRefresh } from './useDeferredRefresh';
import { useDeleteConfirmation } from './useDeleteConfirmation';
import { useIsDirty } from './useIsDirty';
import { useNameDuplicateCheck } from './useNameDuplicateCheck';

interface Params {
  tagId: number;
  navigation: NavigationProp<'ModifyTag'>;
}

/** Form state, validation, save and delete wiring for ModifyTagScreen. */
export function useModifyTagScreen({ tagId, navigation }: Params) {
  const { tags, refreshTags } = useApp();
  const labels = t();

  const deferredRefreshTags = useDeferredRefresh(refreshTags);
  const { busy, run } = useBusyGuard();

  const tag = useMemo(
    () => tags.find(t => t.id === tagId),
    [tags, tagId],
  );

  const [name, setName] = useState('');
  const userEditedRef = useRef(false);

  const { nameError, checkingName, clearNameError, handleNameChange } = useNameDuplicateCheck({
    existsByName: (value, excludeId) => tagRepository.existsByName(USER_ID, value, excludeId),
    resolveDefaultEnglishName: () => null,
    duplicateErrorKey: labels.create_tag_error_duplicate,
    checkErrorKey: labels.error_generic,
    excludeId: tagId,
  });

  useEffect(() => {
    if (tag && !userEditedRef.current) {
      setName(tag.name);
      clearNameError();
    }
  }, [tag, clearNameError]);

  const handleNameChangeLocal = (text: string) => {
    userEditedRef.current = true;
    handleNameChange(text, setName);
  };

  const handleSave = async () => {
    Keyboard.dismiss();
    const trimmed = name.trim();
    if (!trimmed || nameError || checkingName) return;

    await run(async () => {
      await runWithErrorAlert(async () => {
        await tagRepository.update(tagId, { name: trimmed });
        navigation.goBack();
        deferredRefreshTags();
      }, ERROR_PREFIXES.tagUpdate);
    });
  };

  const {
    visible: deleteModalVisible, busy: deleting, open: openDeleteModal,
    close: closeDeleteModal, confirm: confirmDelete,
  } = useDeleteConfirmation({
    deleteFn: () => tagRepository.delete(tagId),
    onSuccess: async () => {
      navigation.goBack();
      deferredRefreshTags();
    },
    errorPrefix: ERROR_PREFIXES.tagDelete,
  });

  const isEmpty = !name.trim();

  /** The name the form opened with — Save only applies an actual change. */
  const baseline = useMemo(() => (tag ? { name: tag.name.trim() } : null), [tag]);
  const { isDirty, resetBaseline } = useIsDirty(baseline, { name: name.trim() });

  useEffect(() => {
    if (!tag || userEditedRef.current) return;
    resetBaseline(baseline);
  }, [tag, baseline, resetBaseline]);

  const isDisabled = isEmpty || !!nameError || checkingName || !isDirty;
  const hintText = isEmpty ? labels.create_tag_error_empty : nameError;

  return {
    tag,
    name,
    handleNameChangeLocal,
    handleSave,
    busy,
    deleting,
    deleteModalVisible,
    openDeleteModal,
    closeDeleteModal,
    confirmDelete,
    isDisabled,
    hintText,
  };
}
