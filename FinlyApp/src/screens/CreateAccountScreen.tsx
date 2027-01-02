import { View, StyleSheet } from 'react-native';
import ScreenShell from '../components/ScreenShell';
import { useNavigation } from '@react-navigation/native';
import { useConfig } from '../context/ConfigContext';
import { useCreateAccountForm } from '../hooks/useCreateAccountForm';
import { t } from '../i18n';
import { type NavigationProp } from '../constants/types';
import { ACCOUNT_ICONS } from '../constants/accountIcons';
import AccountForm from '../components/AccountForm';

export default function CreateAccountScreen() {
  const { config } = useConfig();
  const labels = t();
  const navigation = useNavigation<NavigationProp<'CreateAccount'>>();

  const {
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
    handleSelectIcon,
    handleColorSelect,
    handleDescriptionChange,
    handleInitialBalanceChange,
    handleCreate,
  } = useCreateAccountForm({ navigation });

  return (
    <ScreenShell>
      <View style={styles.content}>
        <AccountForm
          nameLabel={labels.form_name}
          namePlaceholder={labels.create_account_name}
          name={name}
          onNameChange={handleNameChange}
          nameError={nameError}
          nameEmptyError={labels.create_account_error_empty}
          icons={ACCOUNT_ICONS}
          iconShape={config.accountIconShape}
          symbolTitle={labels.create_account_symbols}
          colorTitle={labels.create_account_color}
          selectedIcon={selectedIcon}
          onSelectIcon={handleSelectIcon}
          selectedColor={selectedColor}
          customColor={customColor}
          onSelectColor={handleColorSelect}
          showInitialBalance
          initialBalanceLabel={labels.create_account_initial_balance}
          initialBalanceA11yLabel={labels.a11y_initial_balance}
          initialBalanceRaw={initialBalanceRaw}
          onInitialBalanceChange={handleInitialBalanceChange}
          noteLabel={labels.create_account_note}
          description={description}
          onDescriptionChange={handleDescriptionChange}
          hintText={hintText}
          submitLabel={labels.create_account_button}
          isSubmitDisabled={!canCreate || busy}
          onSubmit={handleCreate}
        />
      </View>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
  },
});
