import { View, StyleSheet } from 'react-native';
import ScreenShell from '../components/ScreenShell';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import { useConfig } from '../context/ConfigContext';
import { useModifyTagScreen } from '../hooks/useModifyTagScreen';
import { t } from '../i18n';
import { type RootStackParamList, type NavigationProp, MAX_TAG_NAME_LENGTH } from '../constants/types';
import { ICONS } from '../constants/icons';
import DeleteConfirmationModal from '../components/DeleteConfirmationModal';
import ModalEntitySubject from '../components/ModalEntitySubject';
import LabeledTextField from '../components/form/LabeledTextField';
import { formStyles } from '../components/form/formStyles';
import PrimaryButton from '../components/form/PrimaryButton';
import FormActions from '../components/form/FormActions';
import { CARD_BORDER_RADIUS } from '../components/componentStyles';
import { SPACING } from '../constants/spacing';
import { FONT_WEIGHTS } from '../constants/fontWeights';

type ModifyTagRouteProp = RouteProp<RootStackParamList, 'ModifyTag'>;

export default function ModifyTagScreen() {
  const { activeColors: c } = useConfig();
  const labels = t();
  const navigation = useNavigation<NavigationProp<'ModifyTag'>>();
  const route = useRoute<ModifyTagRouteProp>();
  const { tagId } = route.params;

  const {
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
  } = useModifyTagScreen({ tagId, navigation });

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
