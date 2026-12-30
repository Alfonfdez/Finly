import { useEffect, useMemo, memo, type ComponentType } from 'react';
import { useNavigation } from '@react-navigation/native';
import { createNativeStackNavigator, type NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ROUTES, type RootStackParamList, type IconName } from '../constants/types';
import { ICONS } from '../constants/icons';
import HomeScreen from '../screens/HomeScreen';
import AddTransactionScreen from '../screens/AddTransactionScreen';
import AddCategoryScreen from '../screens/AddCategoryScreen';
import CreateCategoryScreen from '../screens/CreateCategoryScreen';
import ModifyCategoryScreen from '../screens/ModifyCategoryScreen';
import AccountsScreen from '../screens/AccountsScreen';
import ModifyAccountScreen from '../screens/ModifyAccountScreen';
import CreateAccountScreen from '../screens/CreateAccountScreen';
import CategoriesScreen from '../screens/CategoriesScreen';
import TransactionsScreen from '../screens/TransactionsScreen';
import AllTransactionsScreen from '../screens/AllTransactionsScreen';
import TransactionDetailsScreen from '../screens/TransactionDetailsScreen';
import ModifyTransactionScreen from '../screens/ModifyTransactionScreen';
import SettingsScreen from '../screens/settings/SettingsScreen';
import AppearanceScreen from '../screens/settings/AppearanceScreen';
import RegionalScreen from '../screens/settings/RegionalScreen';
import PersonalizationScreen from '../screens/settings/PersonalizationScreen';
import DataScreen from '../screens/settings/DataScreen';
import TagsScreen from '../screens/TagsScreen';
import CreateTagScreen from '../screens/CreateTagScreen';
import ModifyTagScreen from '../screens/ModifyTagScreen';
import CommentsScreen from '../screens/CommentsScreen';
import ModifyCommentScreen from '../screens/ModifyCommentScreen';
import PhotosScreen from '../screens/PhotosScreen';
import RecurringScreen from '../screens/RecurringScreen';
import CreateRecurringScreen from '../screens/CreateRecurringScreen';
import ModifyRecurringScreen from '../screens/ModifyRecurringScreen';
import { useConfig } from '../context/ConfigContext';
import { t } from '../i18n';
import { isAndroid } from '../utils/platform';
import HeaderMenuButton from '../components/HeaderMenuButton';
import HeaderSpacer from '../components/HeaderSpacer';
import HeaderTitle from './HeaderTitle';
import { setStackNavigation } from './stackNavigation';

const Stack = createNativeStackNavigator<RootStackParamList>();

type ScreenDef = {
  name: keyof RootStackParamList;
  component: ComponentType<any>;
  icon: IconName;
  label: string;
  wide?: boolean;
  headerLeft?: boolean;
  reserveRight?: boolean;
  options?: Record<string, unknown>;
};

function HomeNavCapture() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  useEffect(() => { setStackNavigation(navigation); }, [navigation]);
  return <HomeScreen />;
}

const HomeStack = memo(function HomeStack() {
  const { activeColors: c } = useConfig();
  const labels = t();

  const screenOptions = useMemo(() => ({
    headerStyle: { backgroundColor: c.surface },
    headerTintColor: c.text,
    headerTitleAlign: 'center' as const,
    headerRight: isAndroid ? () => <HeaderSpacer /> : undefined,
    animationTypeForReplace: 'push' as const,
    freezeOnBlur: true,
  }), [c.surface, c.text]);

  const screens = useMemo<ScreenDef[]>(() => [
    { name: ROUTES.home, component: HomeNavCapture, icon: ICONS.home, label: labels.nav_home, headerLeft: true },
    { name: ROUTES.addTransaction, component: AddTransactionScreen, icon: ICONS.addCircle, label: labels.add_title, wide: true },
    { name: ROUTES.addCategory, component: AddCategoryScreen, icon: ICONS.grid, label: labels.add_cat_title, wide: true, reserveRight: true },
    { name: ROUTES.createCategory, component: CreateCategoryScreen, icon: ICONS.grid, label: labels.create_cat_title, wide: true },
    { name: ROUTES.modifyCategory, component: ModifyCategoryScreen, icon: ICONS.edit, label: labels.modify_cat_title, wide: true },
    { name: ROUTES.categories, component: CategoriesScreen, icon: ICONS.grid, label: labels.nav_categories, headerLeft: true },
    { name: ROUTES.accounts, component: AccountsScreen, icon: ICONS.wallet, label: labels.nav_accounts, headerLeft: true },
    { name: ROUTES.modifyAccount, component: ModifyAccountScreen, icon: ICONS.edit, label: labels.modify_account_title, wide: true },
    { name: ROUTES.createAccount, component: CreateAccountScreen, icon: ICONS.wallet, label: labels.create_account_title, wide: true },
    { name: ROUTES.transactions, component: TransactionsScreen, icon: ICONS.document, label: labels.nav_transactions },
    { name: ROUTES.allTransactions, component: AllTransactionsScreen, icon: ICONS.receipt, label: labels.nav_all_transactions, headerLeft: true },
    { name: ROUTES.settings, component: SettingsScreen, icon: ICONS.settings, label: labels.nav_settings, wide: true },
    { name: ROUTES.settingsAppearance, component: AppearanceScreen, icon: ICONS.appearance, label: labels.settings_appearance, wide: true },
    { name: ROUTES.settingsRegional, component: RegionalScreen, icon: ICONS.regional, label: labels.settings_regional, wide: true },
    { name: ROUTES.settingsPersonalization, component: PersonalizationScreen, icon: ICONS.personalization, label: labels.settings_personalization, wide: true },
    { name: ROUTES.settingsData, component: DataScreen, icon: ICONS.data, label: labels.settings_data, wide: true },
    { name: ROUTES.transactionDetails, component: TransactionDetailsScreen, icon: ICONS.info, label: labels.details_title, wide: true },
    { name: ROUTES.modifyTransaction, component: ModifyTransactionScreen, icon: ICONS.edit, label: labels.modify_title, wide: true },
    { name: ROUTES.tags, component: TagsScreen, icon: ICONS.tag, label: labels.nav_tags, headerLeft: true },
    { name: ROUTES.createTag, component: CreateTagScreen, icon: ICONS.tag, label: labels.create_tag_title, wide: true },
    { name: ROUTES.modifyTag, component: ModifyTagScreen, icon: ICONS.edit, label: labels.modify_tag_title, wide: true },
    { name: ROUTES.comments, component: CommentsScreen, icon: ICONS.comments, label: labels.nav_comments, headerLeft: true },
    { name: ROUTES.modifyComment, component: ModifyCommentScreen, icon: ICONS.edit, label: labels.comments_modify_title, wide: true },
    { name: ROUTES.photos, component: PhotosScreen, icon: ICONS.gallery, label: labels.nav_photos, headerLeft: true },
    { name: ROUTES.recurring, component: RecurringScreen, icon: ICONS.repeat, label: labels.nav_recurring, headerLeft: true },
    { name: ROUTES.createRecurring, component: CreateRecurringScreen, icon: ICONS.repeat, label: labels.recurring_create_title, wide: true },
    { name: ROUTES.modifyRecurring, component: ModifyRecurringScreen, icon: ICONS.edit, label: labels.recurring_edit_title, wide: true },
  ], [labels]);

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      {screens.map(({ name, component, icon, label, wide, headerLeft, reserveRight, options }) => (
        <Stack.Screen
          key={name}
          name={name}
          component={component}
          options={({ route }) => ({
            headerTitle: () => (
              <HeaderTitle key={route.key} icon={icon} label={label} wide={wide} reserveRight={reserveRight} />
            ),
            ...(headerLeft ? { headerLeft: () => <HeaderMenuButton /> } : {}),
            ...options,
          })}
        />
      ))}
    </Stack.Navigator>
  );
});

export default HomeStack;
