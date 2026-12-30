import { createDrawerNavigator } from '@react-navigation/drawer';
import { NavigationContainer } from '@react-navigation/native';
import { DRAWER_WIDTH } from '../constants/layout';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { t } from '../i18n';
import HomeStack from './HomeStack';
import CustomDrawerContent from './CustomDrawerContent';
import { DRAWER_ROOT_SCREEN } from './drawerNavigation';
import { FONT_SIZES } from '../constants/fontSizes';

const Drawer = createDrawerNavigator();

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
        name={DRAWER_ROOT_SCREEN}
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
