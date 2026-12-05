import { Text, View, Image, StyleSheet, useWindowDimensions } from 'react-native';
import type { ComponentType } from 'react';
import { useEffect, useMemo, memo } from 'react';
import { Ionicons } from '@expo/vector-icons';
import Constants from 'expo-constants';
import { NavigationContainer, useNavigation } from '@react-navigation/native';
import { createNativeStackNavigator, type NativeStackNavigationProp } from '@react-navigation/native-stack';
import {
  createDrawerNavigator,
  DrawerContentScrollView,
  DrawerItem,
  type DrawerContentComponentProps,
} from '@react-navigation/drawer';
import type { RootStackParamList } from '../constants/types';
import { BUTTON_BORDER_RADIUS } from '../components/componentStyles';
import { HEADER_ACTION_WIDTH } from '../constants/layout';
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
import RecurringScreen from '../screens/RecurringScreen';
import CreateRecurringScreen from '../screens/CreateRecurringScreen';
import ModifyRecurringScreen from '../screens/ModifyRecurringScreen';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { t } from '../i18n';
import { isAndroid, isWeb } from '../utils/platform';
import DrawerMenuButton from '../components/DrawerMenuButton';
import HeaderSpacer from '../components/HeaderSpacer';
import { openDrawerScreen, type DrawerScreenName } from './drawerNavigation';
import { FONT_SIZES } from '../constants/fontSizes';
import { SPACING } from '../constants/spacing';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Drawer = createDrawerNavigator();

let _stackNav: NativeStackNavigationProp<RootStackParamList> | null = null;

type ScreenDef = {
  name: keyof RootStackParamList;
  component: ComponentType<any>;
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  wide?: boolean;
  headerLeft?: boolean;
  reserveRight?: boolean;
  options?: Record<string, unknown>;
};

const HEADER_TITLE_LINE_HEIGHT = 20;
const HEADER_TITLE_WEB_LINE_HEIGHT = 24;

type DrawerItemDef =
  | { label: string; icon: keyof typeof Ionicons.glyphMap; screen: DrawerScreenName }
  | { separator: true };

const HeaderTitle = memo(function HeaderTitle({
  icon, label, wide = false, reserveRight = false,
}: { icon: keyof typeof Ionicons.glyphMap; label: string; wide?: boolean; reserveRight?: boolean }) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const { width } = useWindowDimensions();
  const maxWidth = Math.max(140, width - (wide ? 100 : 150) - (reserveRight ? HEADER_ACTION_WIDTH : 0));
  return (
    <Text
      accessibilityLabel={label}
      numberOfLines={2}
      ellipsizeMode="tail"
      allowFontScaling={false}
      style={[
        styles.headerTitleText,
        {
          color: c.text,
          fontSize: fs(FONT_SIZES.navTitle),
          lineHeight: fs(isWeb ? HEADER_TITLE_WEB_LINE_HEIGHT : HEADER_TITLE_LINE_HEIGHT),
          maxWidth,
          textAlign: 'center',
        },
      ]}
    >
      <Ionicons name={icon} size={20} color={c.text} accessible={false} aria-hidden /> {label}
    </Text>
  );
});

const StackHeaderLeft = memo(function StackHeaderLeft() {
  const labels = t();
  return <DrawerMenuButton accessibilityLabel={labels.home_open_menu} />;
});

function DrawerNavItem({
  label,
  icon,
  onPress,
}: {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
}) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  return (
    <DrawerItem
      label={() => (
        <Text numberOfLines={2} style={[styles.drawerItemLabel, { color: c.text, fontSize: fs(FONT_SIZES.body) }]}>
          {label}
        </Text>
      )}
      onPress={onPress}
      icon={({ color, size }) => <Ionicons name={icon} size={size} color={color} accessible={false} aria-hidden />}
      inactiveTintColor={c.textSecondary}
    />
  );
}

function CustomDrawerContent(props: DrawerContentComponentProps) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = t();

  const drawerItems: DrawerItemDef[] = [
    { label: labels.nav_home, icon: 'home-outline', screen: 'Home' },
    { label: labels.nav_all_transactions, icon: 'receipt-outline', screen: 'AllTransactions' },
    { label: labels.nav_recurring, icon: 'repeat-outline', screen: 'Recurring' },
    { label: labels.nav_accounts, icon: 'wallet-outline', screen: 'Accounts' },
    { label: labels.nav_categories, icon: 'grid-outline', screen: 'Categories' },
    { label: labels.nav_tags, icon: 'pricetag-outline', screen: 'Tags' },
    { label: labels.nav_comments, icon: 'chatbubble-ellipses-outline', screen: 'Comments' },
    { separator: true },
    { label: labels.nav_settings, icon: 'settings-outline', screen: 'Settings' },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: c.surface }}>
      <DrawerContentScrollView {...props} style={{ backgroundColor: c.surface }}>
        <View style={[styles.drawerHeader, { borderBottomColor: c.border }]}>
          <Image source={require('../../assets/icon.png')} style={styles.drawerLogo} />
          <Text style={[styles.drawerTitle, { color: c.primary, fontSize: fs(FONT_SIZES.amount) }]}>Finly</Text>
        </View>
        {drawerItems.map((item, index) =>
          'separator' in item ? (
            <View key={`sep-${index}`} style={[styles.separator, { backgroundColor: c.border }]} />
          ) : (
            <DrawerNavItem
              key={item.screen}
              label={item.label}
              icon={item.icon}
              onPress={() => openDrawerScreen(props.navigation, _stackNav, item.screen)}
            />
          ),
        )}
      </DrawerContentScrollView>
      <Text style={[styles.drawerVersion, { color: c.textSecondary, fontSize: fs(FONT_SIZES.tiny) }]}>
        v{Constants.expoConfig?.version}
      </Text>
    </View>
  );
}

function HomeNavCapture() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  useEffect(() => { _stackNav = navigation; }, [navigation]);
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
    { name: 'Home', component: HomeNavCapture, icon: 'home-outline', label: labels.nav_home, headerLeft: true },
    { name: 'AddTransaction', component: AddTransactionScreen, icon: 'add-circle-outline', label: labels.add_title, wide: true },
    { name: 'AddCategory', component: AddCategoryScreen, icon: 'grid-outline', label: labels.add_cat_title, wide: true, reserveRight: true },
    { name: 'CreateCategory', component: CreateCategoryScreen, icon: 'grid-outline', label: labels.create_cat_title, wide: true },
    { name: 'ModifyCategory', component: ModifyCategoryScreen, icon: 'create-outline', label: labels.modify_cat_title, wide: true },
    { name: 'Categories', component: CategoriesScreen, icon: 'grid-outline', label: labels.nav_categories, headerLeft: true },
    { name: 'Accounts', component: AccountsScreen, icon: 'wallet-outline', label: labels.nav_accounts, headerLeft: true },
    { name: 'ModifyAccount', component: ModifyAccountScreen, icon: 'create-outline', label: labels.modify_account_title, wide: true },
    { name: 'CreateAccount', component: CreateAccountScreen, icon: 'wallet-outline', label: labels.create_account_title, wide: true },
    { name: 'Transactions', component: TransactionsScreen, icon: 'document-text-outline', label: labels.nav_transactions },
    { name: 'AllTransactions', component: AllTransactionsScreen, icon: 'receipt-outline', label: labels.nav_all_transactions, headerLeft: true },
    { name: 'Settings', component: SettingsScreen, icon: 'settings-outline', label: labels.nav_settings, wide: true },
    { name: 'SettingsAppearance', component: AppearanceScreen, icon: 'color-palette-outline', label: labels.settings_appearance, wide: true },
    { name: 'SettingsRegional', component: RegionalScreen, icon: 'globe-outline', label: labels.settings_regional, wide: true },
    { name: 'SettingsPersonalization', component: PersonalizationScreen, icon: 'options-outline', label: labels.settings_personalization, wide: true },
    { name: 'SettingsData', component: DataScreen, icon: 'server-outline', label: labels.settings_data, wide: true },
    { name: 'TransactionDetails', component: TransactionDetailsScreen, icon: 'information-circle-outline', label: labels.details_title, wide: true },
    { name: 'ModifyTransaction', component: ModifyTransactionScreen, icon: 'create-outline', label: labels.modify_title, wide: true },
    { name: 'Tags', component: TagsScreen, icon: 'pricetag-outline', label: labels.nav_tags, headerLeft: true },
    { name: 'CreateTag', component: CreateTagScreen, icon: 'pricetag-outline', label: labels.create_tag_title, wide: true },
    { name: 'ModifyTag', component: ModifyTagScreen, icon: 'create-outline', label: labels.modify_tag_title, wide: true },
    { name: 'Comments', component: CommentsScreen, icon: 'chatbubble-ellipses-outline', label: labels.nav_comments, headerLeft: true },
    { name: 'ModifyComment', component: ModifyCommentScreen, icon: 'create-outline', label: labels.comments_modify_title, wide: true },
    { name: 'Recurring', component: RecurringScreen, icon: 'repeat-outline', label: labels.nav_recurring, headerLeft: true },
    { name: 'CreateRecurring', component: CreateRecurringScreen, icon: 'repeat-outline', label: labels.recurring_create_title, wide: true },
    { name: 'ModifyRecurring', component: ModifyRecurringScreen, icon: 'create-outline', label: labels.recurring_edit_title, wide: true },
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
            ...(headerLeft ? { headerLeft: () => <StackHeaderLeft /> } : {}),
            ...options,
          })}
        />
      ))}
    </Stack.Navigator>
  );
});

function AppDrawer() {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = t();

  return (
    <Drawer.Navigator
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={{
        drawerStyle: { backgroundColor: c.surface, width: 260 },
        drawerLabelStyle: { color: c.text, fontSize: fs(FONT_SIZES.title) },
        drawerActiveTintColor: c.primary,
        drawerInactiveTintColor: c.textSecondary,
      }}
    >
      <Drawer.Screen
        name="Main"
        component={HomeStack}
        options={{
          headerShown: false,
          drawerLabel: labels.nav_home,
        }}
      />
    </Drawer.Navigator>
  );
}

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <AppDrawer />
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  // Two lines keep long translations (e.g. "Todas las transacciones") readable;
  // the library clamps string labels to one line, so the label is a node.
  drawerItemLabel: {
    fontWeight: '500',
    lineHeight: 24,
    textAlignVertical: 'center',
  },
  drawerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    padding: 20,
    borderBottomWidth: 1,
    marginBottom: SPACING.sm,
  },
  drawerLogo: {
    width: 36,
    height: 36,
    borderRadius: BUTTON_BORDER_RADIUS,
  },
  drawerTitle: {
    fontWeight: '700',
  },
  separator: {
    height: 1,
    marginVertical: SPACING.md,
    marginHorizontal: SPACING.lg,
  },
  drawerVersion: {
    textAlign: 'right',
    paddingVertical: SPACING.md,
    paddingRight: SPACING.lg,
  },
  headerTitleText: {
    fontWeight: '600',
    flexShrink: 1,
  },
});
