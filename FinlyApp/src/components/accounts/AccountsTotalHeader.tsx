import { View, Text, StyleSheet } from 'react-native';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { t } from '../../i18n';
import { formatSignedCurrency, HIDDEN_BALANCE } from '../../utils/currencyFormat';
import AmountText from '../AmountText';
import EyeToggle from '../EyeToggle';
import { BORDER_WIDTH } from '../componentStyles';
import { FONT_SIZES } from '../../constants/fontSizes';
import { SPACING } from '../../constants/spacing';
import { FONT_WEIGHTS } from '../../constants/fontWeights';

interface Props {
  total: number;
  isBalanceHidden: boolean;
  onToggleReveal: () => void;
}

export default function AccountsTotalHeader({ total, isBalanceHidden, onToggleReveal }: Props) {
  const { activeColors: c, config } = useConfig();
  const fs = useFontSize();
  const labels = t();

  return (
    <View style={[styles.totalSection, { backgroundColor: c.surface, borderBottomColor: c.border }]}>
      <Text style={[styles.totalLabel, { color: c.textSecondary, fontSize: fs(FONT_SIZES.body) }]}>
        {labels.accounts_total}:
      </Text>
      <View style={styles.totalRow}>
        <AmountText
          text={isBalanceHidden
            ? HIDDEN_BALANCE
            : formatSignedCurrency(total, config.currency, config.decimalSeparator)}
          size={fs(FONT_SIZES.balance)}
          color={isBalanceHidden ? c.textSecondary : (total >= 0 ? c.green : c.red)}
          style={styles.totalValue}
        />
        <EyeToggle isHidden={isBalanceHidden} onToggle={onToggleReveal} color={c.textSecondary} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  totalSection: {
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.lg,
    borderBottomWidth: BORDER_WIDTH.hairline,
    alignItems: 'center',
  },
  totalLabel: {
    fontWeight: FONT_WEIGHTS.medium,
    marginBottom: SPACING.xxs,
  },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  totalValue: {
    fontWeight: FONT_WEIGHTS.bold,
  },
});
