import { useState } from 'react';
import { View, Text, StyleSheet, Keyboard } from 'react-native';
import ScreenShell from '../components/ScreenShell';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import { useConfig } from '../context/ConfigContext';
import { useApp } from '../context/AppContext';
import { useFontSize } from '../hooks/useFontSize';
import { useNameDuplicateCheck } from '../hooks/useNameDuplicateCheck';
import { useColorSelection } from '../hooks/useColorSelection';
import { useDeferredRefresh } from '../hooks/useDeferredRefresh';
import { useBusyGuard } from '../hooks/useBusyGuard';
import { t, getDefaultCategoryIdByName, getDefaultEnglishName } from '../i18n';
import { categoryRepository } from '../database';
import { type RootStackParamList, type NavigationProp, TRANSACTION_TYPES, MAX_CATEGORY_NAME_LENGTH, MAX_CATEGORIES_PER_TYPE, USER_ID } from '../constants/types';
import { setPendingCategory } from '../utils/pendingCategory';
import { countCategoriesOfType } from '../utils/categoryUtils';
import { countAtLimit } from '../utils/limits';
import { ERROR_PREFIXES, runWithErrorAlert } from '../utils/errors';
import { getIconColorHintText } from '../utils/formHints';
import { CATEGORY_ICONS } from '../constants/categoryIcons';
import { ICONS } from '../constants/icons';
import IconColorSection from '../components/IconColorSection';
import FormSectionHeader from '../components/form/FormSectionHeader';
import { formStyles } from '../components/form/formStyles';
import LabeledTextField from '../components/form/LabeledTextField';
import PrimaryButton from '../components/form/PrimaryButton';
import FormActions from '../components/form/FormActions';
import FormScrollView from '../components/form/FormScrollView';
import { FONT_SIZES } from '../constants/fontSizes';
import { SPACING } from '../constants/spacing';

type CreateCategoryRouteProp = RouteProp<RootStackParamList, 'CreateCategory'>;

export default function CreateCategoryScreen() {
  const { activeColors: c, config } = useConfig();
  const { refreshCategories, categories } = useApp();
  const fs = useFontSize();
  const labels = t();
  const navigation = useNavigation<NavigationProp<'CreateCategory'>>();
  const route = useRoute<CreateCategoryRouteProp>();

  const type = route.params?.type ?? TRANSACTION_TYPES.expense;
  const fromTransaction = route.params?.fromTransaction === true;

  const [name, setName] = useState('');
  const [selectedIcon, setSelectedIcon] = useState<string | null>(null);
  const { selectedColor, customColor, handleColorSelect } = useColorSelection();

  const deferredRefreshCategories = useDeferredRefresh(refreshCategories);
  const { busy, run } = useBusyGuard();

  const { nameError, checkingName, handleNameChange } = useNameDuplicateCheck({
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
  const typeLabel = type === TRANSACTION_TYPES.expense ? labels.create_cat_expense : labels.create_cat_income;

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

  return (
    <ScreenShell>
      <View style={styles.content}>
        <FormScrollView>
          <LabeledTextField
            label={labels.form_name}
            labelIcon={ICONS.idCard}
            labelStyle={formStyles.firstSection}
            placeholder={labels.create_cat_name_placeholder}
            value={name}
            onChangeText={(v) => handleNameChange(v, setName)}
            maxLength={MAX_CATEGORY_NAME_LENGTH}
            autoCapitalize="words"
            autoCorrect={false}
            error={name.trim().length === 0 ? labels.create_cat_error_name_empty : nameError}
            showCounter
            counterInHeader
          />

          <FormSectionHeader title={labels.create_cat_type} icon={ICONS.transfer} />
          <Text style={[styles.typeText, { color: c.textSecondary, fontSize: fs(FONT_SIZES.body) }]}>
            {typeLabel}
          </Text>

          <IconColorSection
            icons={CATEGORY_ICONS}
            shape={config.categoryIconShape}
            symbolTitle={labels.create_cat_symbols}
            colorTitle={labels.create_cat_color}
            selectedIcon={selectedIcon}
            onSelectIcon={setSelectedIcon}
            selectedColor={selectedColor}
            customColor={customColor}
            onSelectColor={handleColorSelect}
          />

          <FormActions
            saveHint={atCategoryLimit ? labels.create_cat_error_limit(MAX_CATEGORIES_PER_TYPE) : hintText}
          >
            <PrimaryButton label={labels.create_cat_add} onPress={handleCreate} disabled={!canCreate || busy} />
          </FormActions>
        </FormScrollView>
      </View>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
  },
  typeText: {
    marginLeft: SPACING.xs,
  },
});
