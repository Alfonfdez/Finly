import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { formatSignedCurrency, HIDDEN_BALANCE } from '../../utils/currencyFormat';
import { withAlpha } from '../../utils/color';
import { getDisplayCategoryName } from '../../i18n';
import { ALPHA_BADGE } from '../../constants/alpha';
import { BORDER_WIDTH, PILL_RADIUS } from '../componentStyles';
import { ICON_SIZES } from '../../constants/icons';
import { FONT_SIZES } from '../../constants/fontSizes';
import { SPACING } from '../../constants/spacing';
import { FONT_WEIGHTS } from '../../constants/fontWeights';
import AmountText from '../AmountText';
import EyeToggle from '../EyeToggle';
import type { Category } from '../../database/types';
import type { IconName } from '../../constants/types';

interface Props {
  category: Category;
  categoryTotal: number;
  periodLabel: string | null;
  isBalanceHidden: boolean;
  onToggleReveal: () => void;
}

export default function TransactionCategoryHeader({
  category,
  categoryTotal,
  periodLabel,
  isBalanceHidden,
  onToggleReveal,
}: Props) {
  const { activeColors: c, config } = useConfig();
  const fs = useFontSize();

  return (
    <View style={[styles.categoryInfo, { borderBottomColor: c.border }]}>
      <View style={styles.categoryRow}>
        <View style={[styles.categoryIcon, { backgroundColor: withAlpha(category.color, ALPHA_BADGE) }]}>
          <Ionicons name={category.icon as IconName} size={ICON_SIZES.header} color={category.color} />
        </View>
        <Text style={[styles.categoryName, { color: c.text, fontSize: fs(FONT_SIZES.title) }]} numberOfLines={2}>
          {getDisplayCategoryName(category)}
        </Text>
      </View>
      <View style={styles.categoryTotalRow}>
        <AmountText
          text={isBalanceHidden ? HIDDEN_BALANCE : formatSignedCurrency(categoryTotal, config.currency, config.decimalSeparator)}
          size={fs(FONT_SIZES.balance)}
          color={isBalanceHidden ? c.textSecondary : categoryTotal >= 0 ? c.green : c.red}
          style={styles.categoryTotal}
        />
        <EyeToggle isHidden={isBalanceHidden} onToggle={onToggleReveal} color={c.textSecondary} />
      </View>
      {periodLabel ? (
        <Text style={[styles.categoryPeriod, { color: c.textSecondary, fontSize: fs(FONT_SIZES.compact) }]}>
          {periodLabel}
        </Text>
      ) : null}
    </View>
  );
}

const CATEGORY_AVATAR_SIZE = 28;

const styles = StyleSheet.create({
  categoryInfo: {
    alignItems: 'center',
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    borderBottomWidth: BORDER_WIDTH.hairline,
  },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  categoryIcon: {
    width: CATEGORY_AVATAR_SIZE,
    height: CATEGORY_AVATAR_SIZE,
    borderRadius: PILL_RADIUS,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm,
  },
  categoryName: { fontWeight: FONT_WEIGHTS.semibold },
  categoryTotalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  categoryTotal: { fontWeight: FONT_WEIGHTS.bold },
  categoryPeriod: { marginTop: SPACING.xxs, textAlign: 'center' },
});
