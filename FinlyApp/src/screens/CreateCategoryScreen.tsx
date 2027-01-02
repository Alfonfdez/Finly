import { View, Text, StyleSheet } from 'react-native';
import ScreenShell from '../components/ScreenShell';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { useCreateCategoryForm } from '../hooks/useCreateCategoryForm';
import { t } from '../i18n';
import { type RootStackParamList, type NavigationProp, TRANSACTION_TYPES, MAX_CATEGORY_NAME_LENGTH, MAX_CATEGORIES_PER_TYPE } from '../constants/types';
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
  const fs = useFontSize();
  const labels = t();
  const navigation = useNavigation<NavigationProp<'CreateCategory'>>();
  const route = useRoute<CreateCategoryRouteProp>();

  const type = route.params?.type ?? TRANSACTION_TYPES.expense;
  const fromTransaction = route.params?.fromTransaction === true;

  const {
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
    handleSelectIcon,
    handleColorSelect,
    handleCreate,
  } = useCreateCategoryForm({ type, fromTransaction, navigation });

  const typeLabel = type === TRANSACTION_TYPES.expense ? labels.create_cat_expense : labels.create_cat_income;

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
            onChangeText={handleNameChange}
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
            onSelectIcon={handleSelectIcon}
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
