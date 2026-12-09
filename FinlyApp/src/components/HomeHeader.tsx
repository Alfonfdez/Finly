import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { ICONS, ICON_SIZES } from '../constants/icons';
import { formatAmount, formatSignedCurrency, HIDDEN_BALANCE } from '../utils/formatters';
import { badgeShapeFor } from '../utils/badgeShape';
import { t, getDisplayAccountName } from '../i18n';
import type { Account } from '../database/types';
import EyeToggle from './EyeToggle';
import IconBadge from './IconBadge';
import AmountText from './AmountText';
import { FONT_SIZES } from '../constants/fontSizes';
import { SPACING } from '../constants/spacing';

interface HomeHeaderProps {
  activeAccount: Account;
  isBalanceHidden: boolean;
  onToggleReveal: () => void;
  total: number;
  totalColor: string;
  totalIncomeAll: number;
  totalExpensesAll: number;
  onOpenAccountModal: () => void;
}

export default function HomeHeader({
  activeAccount,
  isBalanceHidden,
  onToggleReveal,
  total,
  totalColor,
  totalIncomeAll,
  totalExpensesAll,
  onOpenAccountModal,
}: HomeHeaderProps) {
  const { activeColors: c, config } = useConfig();
  const fs = useFontSize();
  const labels = t();

  return (
    <View style={[styles.container, { backgroundColor: c.surface }]}>
      <TouchableOpacity
        style={styles.accountRow}
        onPress={onOpenAccountModal}
        accessibilityRole="button"
        accessibilityLabel={getDisplayAccountName(activeAccount)}
      >
        <IconBadge
          icon={activeAccount.icon}
          color={activeAccount.color}
          shape={badgeShapeFor(config, 'account')}
          size={24}
          iconSize={ICON_SIZES.action}
          roundedRadius={4}
        />
        <Text style={[{ color: c.textSecondary, fontSize: fs(FONT_SIZES.body) }]}>{getDisplayAccountName(activeAccount)}</Text>
        <Ionicons name={ICONS.chevronDownOutline} size={ICON_SIZES.inline} color={c.textSecondary} />
      </TouchableOpacity>
      <View style={styles.balanceRow}>
        <AmountText
          text={isBalanceHidden ? HIDDEN_BALANCE : formatSignedCurrency(total, config.currency, config.decimalSeparator)}
          size={fs(FONT_SIZES.display)}
          color={isBalanceHidden ? c.textSecondary : totalColor}
          style={styles.totalText}
        />
        <EyeToggle isHidden={isBalanceHidden} onToggle={onToggleReveal} color={c.textSecondary} />
      </View>
      <View style={styles.summaryRow}>
        {isBalanceHidden ? (
          <>
            <View style={styles.summaryItem}>
              <Text style={{ color: c.textSecondary, fontWeight: '700', fontSize: fs(FONT_SIZES.body) }}>{HIDDEN_BALANCE}</Text>
              <Text style={{ color: c.textSecondary, fontSize: fs(FONT_SIZES.small) }}>{labels.home_income}</Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={{ color: c.textSecondary, fontWeight: '700', fontSize: fs(FONT_SIZES.body) }}>{HIDDEN_BALANCE}</Text>
              <Text style={{ color: c.textSecondary, fontSize: fs(FONT_SIZES.small) }}>{labels.home_expenses}</Text>
            </View>
          </>
        ) : (
          <>
            <View style={styles.summaryItem}>
              <AmountText
                text={`+${formatAmount(totalIncomeAll, config)}`}
                size={fs(FONT_SIZES.body)}
                color={c.green}
                style={styles.summaryAmount}
                lines={1}
              />
              <Text style={{ color: c.textSecondary, fontSize: fs(FONT_SIZES.small) }}>{labels.home_income}</Text>
            </View>
            <View style={styles.summaryItem}>
              <AmountText
                text={`-${formatAmount(totalExpensesAll, config)}`}
                size={fs(FONT_SIZES.body)}
                color={c.red}
                style={styles.summaryAmount}
                lines={1}
              />
              <Text style={{ color: c.textSecondary, fontSize: fs(FONT_SIZES.small) }}>{labels.home_expenses}</Text>
            </View>
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
  },
  accountRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  balanceRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  summaryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
    alignSelf: 'stretch',
    justifyContent: 'center',
  },
  summaryItem: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: SPACING.xs,
    maxWidth: '100%',
    justifyContent: 'center',
  },
  summaryAmount: { fontWeight: '700' },
  totalText: { fontWeight: '700', marginVertical: 2 },
});
