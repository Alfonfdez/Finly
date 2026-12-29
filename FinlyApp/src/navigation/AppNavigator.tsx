import { Text, View, Image, StyleSheet, useWindowDimensions } from 'react-native';
import type { ComponentType } from 'react';
import { useEffect, useMemo, memo } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { NavigationContainer, useNavigation } from '@react-navigation/native';
import { createNativeStackNavigator, type NativeStackNavigationProp } from '@react-navigation/native-stack';
import {
  createDrawerNavigator,
  DrawerContentScrollView,
  DrawerItem,
  type DrawerContentComponentProps,
} from '@react-navigation/drawer';
import type { RootStackParamList, IconName } from '../constants/types';
import { ICONS, ICON_SIZES } from '../constants/icons';
import { BUTTON_BORDER_RADIUS, BORDER_WIDTH, SMALL_CONTROL_SIZE } from '../components/componentStyles';
import DrawerFooter from '../components/DrawerFooter';
import { HEADER_ACTION_WIDTH, DRAWER_WIDTH, HAIRLINE_THICKNESS } from '../constants/layout';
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
import HeaderMenuButton from '../components/HeaderMenuButton';
import HeaderSpacer from '../components/HeaderSpacer';
import { openDrawerScreen, DRAWER_SCREENS, type DrawerScreenName } from './drawerNavigation';
import { FONT_SIZES } from '../constants/fontSizes';
import { SPACING } from '../constants/spacing';
import { FONT_WEIGHTS } from '../constants/fontWeights';
import { LINE_HEIGHTS } from '../constants/typography';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Drawer = createDrawerNavigator();

let _stackNav: NativeStackNavigationProp<RootStackParamList> | null = null;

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

const HEADER_TITLE_LINE_HEIGHT = 20;
const HEADER_TITLE_WEB_LINE_HEIGHT = 24;

type DrawerItemDef =
  | { label: string; icon: IconName; screen: DrawerScreenName }
  | { separator: true };

const HeaderTitle = memo(function HeaderTitle({
  icon, label, wide = false, reserveRight = false,
}: { icon: IconName; label: string; wide?: boolean; reserveRight?: boolean }) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const { width } = useWindowDimensions();
  const maxWidth = Math.max(
    HEADER_TITLE_MIN_WIDTH,
    width - (wide ? HEADER_TITLE_RESERVED_WIDE : HEADER_TITLE_RESERVED_NARROW) - (reserveRight ? HEADER_ACTION_WIDTH : 0),
  );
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
      <Ionicons name={icon} size={ICON_SIZES.control} color={c.text} accessible={false} aria-hidden /> {label}
    </Text>
  );
});

function DrawerNavItem({
  label,
  icon,
  onPress,
}: {
  label: string;
  icon: IconName;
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
    { label: labels.nav_home, icon: ICONS.home, screen: DRAWER_SCREENS.home },
    { label: labels.nav_all_transactions, icon: ICONS.receipt, screen: DRAWER_SCREENS.allTransactions },
    { label: labels.nav_recurring, icon: ICONS.repeat, screen: DRAWER_SCREENS.recurring },
    { label: labels.nav_accounts, icon: ICONS.wallet, screen: DRAWER_SCREENS.accounts },
    { label: labels.nav_categories, icon: ICONS.grid, screen: DRAWER_SCREENS.categories },
    { label: labels.nav_tags, icon: ICONS.tag, screen: DRAWER_SCREENS.tags },
    { label: labels.nav_comments, icon: ICONS.comments, screen: DRAWER_SCREENS.comments },
    { separator: true },
    { label: labels.nav_settings, icon: ICONS.settings, screen: DRAWER_SCREENS.settings },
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
      <DrawerFooter />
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
    { name: 'Home', component: HomeNavCapture, icon: ICONS.home, label: labels.nav_home, headerLeft: true },
    { name: 'AddTransaction', component: AddTransactionScreen, icon: ICONS.addCircle, label: labels.add_title, wide: true },
    { name: 'AddCategory', component: AddCategoryScreen, icon: ICONS.grid, label: labels.add_cat_title, wide: true, reserveRight: true },
    { name: 'CreateCategory', component: CreateCategoryScreen, icon: ICONS.grid, label: labels.create_cat_title, wide: true },
    { name: 'ModifyCategory', component: ModifyCategoryScreen, icon: ICONS.edit, label: labels.modify_cat_title, wide: true },
    { name: 'Categories', component: CategoriesScreen, icon: ICONS.grid, label: labels.nav_categories, headerLeft: true },
    { name: 'Accounts', component: AccountsScreen, icon: ICONS.wallet, label: labels.nav_accounts, headerLeft: true },
    { name: 'ModifyAccount', component: ModifyAccountScreen, icon: ICONS.edit, label: labels.modify_account_title, wide: true },
    { name: 'CreateAccount', component: CreateAccountScreen, icon: ICONS.wallet, label: labels.create_account_title, wide: true },
    { name: 'Transactions', component: TransactionsScreen, icon: ICONS.document, label: labels.nav_transactions },
    { name: 'AllTransactions', component: AllTransactionsScreen, icon: ICONS.receipt, label: labels.nav_all_transactions, headerLeft: true },
    { name: 'Settings', component: SettingsScreen, icon: ICONS.settings, label: labels.nav_settings, wide: true },
    { name: 'SettingsAppearance', component: AppearanceScreen, icon: ICONS.appearance, label: labels.settings_appearance, wide: true },
    { name: 'SettingsRegional', component: RegionalScreen, icon: ICONS.regional, label: labels.settings_regional, wide: true },
    { name: 'SettingsPersonalization', component: PersonalizationScreen, icon: ICONS.personalization, label: labels.settings_personalization, wide: true },
    { name: 'SettingsData', component: DataScreen, icon: ICONS.data, label: labels.settings_data, wide: true },
    { name: 'TransactionDetails', component: TransactionDetailsScreen, icon: ICONS.info, label: labels.details_title, wide: true },
    { name: 'ModifyTransaction', component: ModifyTransactionScreen, icon: ICONS.edit, label: labels.modify_title, wide: true },
    { name: 'Tags', component: TagsScreen, icon: ICONS.tag, label: labels.nav_tags, headerLeft: true },
    { name: 'CreateTag', component: CreateTagScreen, icon: ICONS.tag, label: labels.create_tag_title, wide: true },
    { name: 'ModifyTag', component: ModifyTagScreen, icon: ICONS.edit, label: labels.modify_tag_title, wide: true },
    { name: 'Comments', component: CommentsScreen, icon: ICONS.comments, label: labels.nav_comments, headerLeft: true },
    { name: 'ModifyComment', component: ModifyCommentScreen, icon: ICONS.edit, label: labels.comments_modify_title, wide: true },
    { name: 'Recurring', component: RecurringScreen, icon: ICONS.repeat, label: labels.nav_recurring, headerLeft: true },
    { name: 'CreateRecurring', component: CreateRecurringScreen, icon: ICONS.repeat, label: labels.recurring_create_title, wide: true },
    { name: 'ModifyRecurring', component: ModifyRecurringScreen, icon: ICONS.edit, label: labels.recurring_edit_title, wide: true },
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

function AppDrawer() {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = t();

  return (
    <Drawer.Navigator
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={{
        drawerStyle: { backgroundColor: c.surface, width: DRAWER_WIDTH },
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

const HEADER_TITLE_MIN_WIDTH = 140;
const HEADER_TITLE_RESERVED_WIDE = 100;
const HEADER_TITLE_RESERVED_NARROW = 150;

const styles = StyleSheet.create({
  // Two lines keep long translations (e.g. "Todas las transacciones") readable;
  // the library clamps string labels to one line, so the label is a node.
  drawerItemLabel: {
    fontWeight: FONT_WEIGHTS.medium,
    lineHeight: LINE_HEIGHTS.title,
    textAlignVertical: 'center',
  },
  drawerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    padding: SPACING.xl,
    borderBottomWidth: BORDER_WIDTH.hairline,
    marginBottom: SPACING.sm,
  },
  drawerLogo: {
    width: SMALL_CONTROL_SIZE,
    height: SMALL_CONTROL_SIZE,
    borderRadius: BUTTON_BORDER_RADIUS,
  },
  drawerTitle: {
    fontWeight: FONT_WEIGHTS.bold,
  },
  separator: {
    height: HAIRLINE_THICKNESS,
    marginVertical: SPACING.md,
    marginHorizontal: SPACING.lg,
  },
  headerTitleText: {
    fontWeight: FONT_WEIGHTS.semibold,
    flexShrink: 1,
  },
});
