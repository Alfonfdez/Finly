import { Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { Account } from '../database/types';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { ICONS, ICON_SIZES } from '../constants/icons';
import { getDisplayAccountName } from '../i18n';
import { BADGE_KINDS, badgeShapeFor } from '../utils/badgeShape';
import IconBadge from './IconBadge';
import { BADGE_SIZES, SELECTION_CHIP_RADIUS } from './componentStyles';
import { FONT_SIZES } from '../constants/fontSizes';
import { SPACING } from '../constants/spacing';
import { FONT_WEIGHTS } from '../constants/fontWeights';

interface Props {
  accountId: number | undefined;
  accounts: (Account & { balance: number })[];
  onPress: () => void;
}

export default function AccountTrigger({ accountId, accounts, onPress }: Props) {
  const { activeColors: c, config } = useConfig();
  const fs = useFontSize();
  const account = accounts.find(x => x.id === accountId);

  return (
    <TouchableOpacity
      style={styles.accountTrigger}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={account ? getDisplayAccountName(account) : undefined}
    >
      {account && (
        <IconBadge
          icon={account.icon}
          color={account.color}
          shape={badgeShapeFor(config, BADGE_KINDS.account)}
          size={BADGE_SIZES.inline}
          iconSize={ICON_SIZES.action}
          roundedRadius={SELECTION_CHIP_RADIUS}
        />
      )}
      <Text style={[styles.accountTriggerName, { color: c.text, fontSize: fs(FONT_SIZES.body) }]} numberOfLines={1}>
        {account ? getDisplayAccountName(account) : ''}
      </Text>
      <Ionicons name={ICONS.chevronDown} size={ICON_SIZES.body} color={c.textSecondary} />
    </TouchableOpacity>
  );
}

const NAME_MAX_WIDTH = 180;

const styles = StyleSheet.create({
  accountTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  accountTriggerName: { fontWeight: FONT_WEIGHTS.semibold, maxWidth: NAME_MAX_WIDTH, flexShrink: 1 },
});
