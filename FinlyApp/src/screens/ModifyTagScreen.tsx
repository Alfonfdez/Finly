import { useState, useMemo, useEffect, useRef } from 'react';
import { View, StyleSheet, Keyboard } from 'react-native';
import ScreenShell from '../components/ScreenShell';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import { useConfig } from '../context/ConfigContext';
import { useNameDuplicateCheck } from '../hooks/useNameDuplicateCheck';
import { useDeferredRefresh } from '../hooks/useDeferredRefresh';
import { useBusyGuard } from '../hooks/useBusyGuard';
import { useDeleteConfirmation } from '../hooks/useDeleteConfirmation';
import { useIsDirty } from '../hooks/useIsDirty';
import { t } from '../i18n';
import { useApp } from '../context/AppContext';
import { tagRepository } from '../database';
import { type RootStackParamList, type NavigationProp, USER_ID, MAX_TAG_NAME_LENGTH } from '../constants/types';
import { ICONS } from '../constants/icons';
import DeleteConfirmationModal from '../components/DeleteConfirmationModal';
import ModalEntitySubject from '../components/ModalEntitySubject';
import LabeledTextField from '../components/form/LabeledTextField';
import { formStyles } from '../components/form/formStyles';
import PrimaryButton from '../components/form/PrimaryButton';
import FormActions from '../components/form/FormActions';
import { ERROR_PREFIXES, runWithErrorAlert } from '../utils/errors';
import { CARD_BORDER_RADIUS } from '../components/componentStyles';
import { SPACING } from '../constants/spacing';
import { FONT_WEIGHTS } from '../constants/fontWeights';

type ModifyTagRouteProp = RouteProp<RootStackParamList, 'ModifyTag'>;

export default function ModifyTagScreen() {
  const { activeColors: c } = useConfig();
  const labels = t();
  const navigation = useNavigation<NavigationProp<'ModifyTag'>>();
  const route = useRoute<ModifyTagRouteProp>();
  const { tags, refreshTags } = useApp();
  const { tagId } = route.params;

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

  return (
    <ScreenShell>
      <View style={styles.content}>
        <LabeledTextField
          label={labels.form_name}
          labelIcon={ICONS.idCard}
          labelStyle={formStyles.firstSection}
          placeholder={labels.create_tag_name_placeholder}
          accessibilityLabel={labels.create_tag_name_placeholder}
          value={name}
          onChangeText={handleNameChangeLocal}
          maxLength={MAX_TAG_NAME_LENGTH}
          returnKeyType="done"
          error={hintText}
          showCounter
          counterInHeader
          inputStyle={styles.input}
        />

        <FormActions
          deleteLabel={labels.delete}
          onDeletePress={openDeleteModal}
          saveHint={hintText}
        >
          <PrimaryButton
            label={labels.modify_tag_save}
            onPress={handleSave}
            disabled={isDisabled || busy || deleting}
            enabledTextColor={c.background}
            disabledBg={c.surface}
            disabledTextColor={c.textSecondary}
          />
        </FormActions>
      </View>

      <DeleteConfirmationModal
        visible={deleteModalVisible}
        title={labels.tags_bulk_delete_confirm_title(1)}
        subject={tag ? <ModalEntitySubject name={tag.name} icon={ICONS.tag} /> : undefined}
        message={labels.modify_tag_delete_confirm_message}
        onConfirm={confirmDelete}
        onCancel={closeDeleteModal}
        busy={deleting}
      />
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
  },
  input: {
    borderRadius: CARD_BORDER_RADIUS,
    paddingHorizontal: SPACING.mdMid,
    paddingVertical: SPACING.mdMid,
    fontWeight: FONT_WEIGHTS.medium,
  },
});
