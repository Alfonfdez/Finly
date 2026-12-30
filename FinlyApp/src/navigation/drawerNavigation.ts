import { CommonActions } from '@react-navigation/native';
import type { DrawerContentComponentProps } from '@react-navigation/drawer';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../constants/types';

export const DRAWER_SCREENS = {
  home: 'Home',
  allTransactions: 'AllTransactions',
  accounts: 'Accounts',
  categories: 'Categories',
  tags: 'Tags',
  comments: 'Comments',
  photos: 'Photos',
  recurring: 'Recurring',
  settings: 'Settings',
} as const;

export type DrawerScreenName = (typeof DRAWER_SCREENS)[keyof typeof DRAWER_SCREENS];

export const ROOT_DRAWER_SCREENS: readonly DrawerScreenName[] = [
  DRAWER_SCREENS.home,
  DRAWER_SCREENS.allTransactions,
  DRAWER_SCREENS.accounts,
  DRAWER_SCREENS.categories,
  DRAWER_SCREENS.tags,
  DRAWER_SCREENS.comments,
  DRAWER_SCREENS.photos,
  DRAWER_SCREENS.recurring,
];

export function openDrawerScreen(
  drawerNavigation: DrawerContentComponentProps['navigation'],
  stackNavigation: NativeStackNavigationProp<RootStackParamList> | null,
  screen: DrawerScreenName,
): void {
  if (ROOT_DRAWER_SCREENS.includes(screen)) {
    stackNavigation?.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: screen as keyof RootStackParamList }],
      }),
    );
  } else {
    drawerNavigation.navigate('Main', { screen });
  }
  drawerNavigation.closeDrawer();
}
