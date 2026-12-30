import { Text, View, Image, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  DrawerContentScrollView,
  DrawerItem,
  type DrawerContentComponentProps,
} from '@react-navigation/drawer';
import type { IconName } from '../constants/types';
import { ICONS } from '../constants/icons';
import { BUTTON_BORDER_RADIUS, BORDER_WIDTH, SMALL_CONTROL_SIZE } from '../components/componentStyles';
import DrawerFooter from '../components/DrawerFooter';
import { HAIRLINE_THICKNESS } from '../constants/layout';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { t } from '../i18n';
import { openDrawerScreen, DRAWER_SCREENS, type DrawerScreenName } from './drawerNavigation';
import { getStackNavigation } from './stackNavigation';
import { FONT_SIZES } from '../constants/fontSizes';
import { SPACING } from '../constants/spacing';
import { FONT_WEIGHTS } from '../constants/fontWeights';
import { LINE_HEIGHTS } from '../constants/typography';

type DrawerItemDef =
  | { label: string; icon: IconName; screen: DrawerScreenName }
  | { separator: true };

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

export default function CustomDrawerContent(props: DrawerContentComponentProps) {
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
    { label: labels.nav_photos, icon: ICONS.gallery, screen: DRAWER_SCREENS.photos },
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
              onPress={() => openDrawerScreen(props.navigation, getStackNavigation(), item.screen)}
            />
          ),
        )}
      </DrawerContentScrollView>
      <DrawerFooter />
    </View>
  );
}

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
});
