import { describe, it, expect, vi } from 'vitest';
import { CommonActions } from '@react-navigation/native';
import type { DrawerContentComponentProps } from '@react-navigation/drawer';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../src/constants/types';
import { openDrawerScreen, ROOT_DRAWER_SCREENS } from '../../src/navigation/drawerNavigation';

function drawerNavigation() {
  const navigate = vi.fn();
  const closeDrawer = vi.fn();
  return {
    navigation: { navigate, closeDrawer } as unknown as DrawerContentComponentProps['navigation'],
    navigate,
    closeDrawer,
  };
}

function stackNavigation() {
  return {
    dispatch: vi.fn(),
  } as unknown as NativeStackNavigationProp<RootStackParamList>;
}

describe('openDrawerScreen', () => {
  it('resets the stack and closes the drawer for All transactions', () => {
    const { navigation, navigate, closeDrawer } = drawerNavigation();
    const stack = stackNavigation();

    openDrawerScreen(navigation, stack, 'AllTransactions');

    expect(ROOT_DRAWER_SCREENS).toContain('AllTransactions');
    expect(stack.dispatch).toHaveBeenCalledWith(CommonActions.reset({
      index: 0,
      routes: [{ name: 'AllTransactions' }],
    }));
    expect(navigate).not.toHaveBeenCalled();
    expect(closeDrawer).toHaveBeenCalledTimes(1);
  });

  it('resets the stack and closes the drawer for Photos', () => {
    const { navigation, navigate, closeDrawer } = drawerNavigation();
    const stack = stackNavigation();

    openDrawerScreen(navigation, stack, 'Photos');

    expect(ROOT_DRAWER_SCREENS).toContain('Photos');
    expect(stack.dispatch).toHaveBeenCalledWith(CommonActions.reset({
      index: 0,
      routes: [{ name: 'Photos' }],
    }));
    expect(navigate).not.toHaveBeenCalled();
    expect(closeDrawer).toHaveBeenCalledTimes(1);
  });

  it('pushes Settings and closes the drawer', () => {
    const { navigation, navigate, closeDrawer } = drawerNavigation();
    const stack = stackNavigation();

    openDrawerScreen(navigation, stack, 'Settings');

    expect(stack.dispatch).not.toHaveBeenCalled();
    expect(navigate).toHaveBeenCalledWith('Main', { screen: 'Settings' });
    expect(closeDrawer).toHaveBeenCalledTimes(1);
  });

  it('closes the drawer even before the stack navigation is available', () => {
    const { navigation, closeDrawer } = drawerNavigation();

    openDrawerScreen(navigation, null, 'Home');

    expect(closeDrawer).toHaveBeenCalledTimes(1);
  });
});
