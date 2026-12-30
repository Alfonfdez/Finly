import { useMemo } from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';
import ScreenShell from '../components/ScreenShell';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import { useConfig } from '../context/ConfigContext';
import { useApp } from '../context/AppContext';
import { useFontSize } from '../hooks/useFontSize';
import { useDeferredRefresh } from '../hooks/useDeferredRefresh';
import { useBusyGuard } from '../hooks/useBusyGuard';
import { useModifyCategoryForm } from '../hooks/useModifyCategoryForm';
import { useCategoryDeleteFlow } from '../hooks/useCategoryDeleteFlow';
import { t } from '../i18n';
import { type RootStackParamList, type NavigationProp, MAX_CATEGORY_NAME_LENGTH, TRANSACTION_TYPES } from '../constants/types';
import { BUTTON_BORDER_RADIUS, BORDER_WIDTH } from '../components/componentStyles';
import { CATEGORY_ICONS } from '../constants/categoryIcons';
import { ICONS } from '../constants/icons';
import IconColorSection from '../components/IconColorSection';
import FormSectionHeader from '../components/form/FormSectionHeader';
import PrimaryButton from '../components/form/PrimaryButton';
import FormActions from '../components/form/FormActions';
import CharCounter from '../components/form/CharCounter';
import FormScrollView from '../components/form/FormScrollView';
import CategoryDeleteModals from '../components/categories/CategoryDeleteModals';
import { formStyles } from '../components/form/formStyles';
import { FONT_SIZES } from '../constants/fontSizes';
import { SPACING } from '../constants/spacing';

type ModifyCategoryRouteProp = RouteProp<RootStackParamList, 'ModifyCategory'>;

export default function ModifyCategoryScreen() {
  const { activeColors: c, config } = useConfig();
  const { categories, refreshCategories, refresh } = useApp();
  const fs = useFontSize();
  const labels = t();
  const navigation = useNavigation<NavigationProp<'ModifyCategory'>>();
  const route = useRoute<ModifyCategoryRouteProp>();
  const { categoryId } = route.params;

  const category = useMemo(
    () => categories.find(cat => cat.id === categoryId),
    [categories, categoryId],
  );

  const { busy, run } = useBusyGuard();
  const deferredRefreshCategories = useDeferredRefresh(refreshCategories);
  const deferredRefresh = useDeferredRefresh(refresh);

  const form = useModifyCategoryForm({
    category,
    categoryId,
    navigation,
    run,
    deferredRefreshCategories,
  });
  const deletion = useCategoryDeleteFlow({
    category,
    categoryId,
    categories,
    navigation,
    run,
    deferredRefreshCategories,
    deferredRefresh,
  });

  if (!category) {
    return (
      <ScreenShell>
        <View style={[styles.content, { justifyContent: 'center', alignItems: 'center' }]}>
          <Text style={{ color: c.textSecondary, fontSize: fs(FONT_SIZES.title) }}>
            {labels.add_cat_no_results}
          </Text>
        </View>
      </ScreenShell>
    );
  }

  return (
    <ScreenShell>
      <View style={styles.content}>
        <FormScrollView>
          <FormSectionHeader
            title={labels.form_name}
            icon={ICONS.idCard}
            style={formStyles.firstSection}
            right={<CharCounter value={form.name.length} maxLength={MAX_CATEGORY_NAME_LENGTH} />}
          />
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: c.surface,
                color: c.text,
                borderColor: form.nameTouched && form.validationError ? c.red : c.border,
                fontSize: fs(FONT_SIZES.body),
              },
            ]}
            placeholder={labels.create_cat_name_placeholder}
            placeholderTextColor={c.textSecondary}
            value={form.name}
            onChangeText={form.handleNameChangeLocal}
            onBlur={() => form.setNameTouched(true)}
            maxLength={Math.max(MAX_CATEGORY_NAME_LENGTH, form.name.length)}
            autoCapitalize="words"
            autoCorrect={false}
          />

          <FormSectionHeader title={labels.modify_cat_type} icon={ICONS.transfer} />
          <Text style={[styles.typeText, { color: c.textSecondary, fontSize: fs(FONT_SIZES.body) }]}>
            {category.type === TRANSACTION_TYPES.expense ? labels.tab_expenses : labels.tab_income}
          </Text>

          <IconColorSection
            icons={CATEGORY_ICONS}
            shape={config.categoryIconShape}
            symbolTitle={labels.create_cat_symbols}
            colorTitle={labels.create_cat_color}
            selectedIcon={form.selectedIcon}
            onSelectIcon={form.handleSelectIcon}
            selectedColor={form.selectedColor}
            customColor={form.customColor}
            onSelectColor={form.handleSelectColor}
          />

          <FormActions
            deleteLabel={labels.delete}
            onDeletePress={deletion.handleDeletePress}
            deleteDisabled={deletion.isLastOfType || busy}
            deleteHint={deletion.isLastOfType ? labels.modify_cat_delete_last : null}
            saveHint={form.validationError}
          >
            <PrimaryButton label={labels.modify_cat_save} onPress={form.handleSave} disabled={!form.canSave || busy} />
          </FormActions>
        </FormScrollView>
      </View>

      <CategoryDeleteModals
        category={category}
        deleteVisible={deletion.deleteModalVisible}
        selectVisible={deletion.selectModalVisible}
        sameTypeCategories={deletion.sameTypeCategories}
        targetCategoryId={deletion.targetCategoryId}
        deleteHasTransactions={deletion.deleteHasTransactions}
        deleteHasRules={deletion.deleteHasRules}
        deleteRemovesData={deletion.deleteRemovesData}
        deleteSubjectSubtitle={deletion.deleteSubjectSubtitle}
        busy={busy}
        onConfirmDelete={deletion.handlePermanentDelete}
        onCancelDelete={deletion.closeDeleteModal}
        onMove={deletion.handleMoveTransactions}
        onConfirmMove={deletion.handleSelectTarget}
        onCancelMove={deletion.closeSelectModal}
        onSelectTarget={deletion.setTargetCategoryId}
      />
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
  },
  input: {
    borderWidth: BORDER_WIDTH.hairline,
    borderRadius: BUTTON_BORDER_RADIUS,
    padding: SPACING.md,
  },
  typeText: {
    marginLeft: SPACING.xs,
  },
});
