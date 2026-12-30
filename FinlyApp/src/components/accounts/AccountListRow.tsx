import { View, StyleSheet } from 'react-native';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { getDisplayAccountName, getDisplayAccountDescription } from '../../i18n';
import { formatAmount, formatSignedCurrency, HIDDEN_BALANCE } from '../../utils/currencyFormat';
import { withAlpha } from '../../utils/color';
import { BADGE_KINDS, badgeShapeFor } from '../../utils/badgeShape';
import { isTotalAccount } from '../../database/helpers';
import { ICON_SIZES } from '../../constants/icons';
import { ALPHA_CHIP, ALPHA_FAINT, ALPHA_STRONG } from '../../constants/alpha';
import { CARD_BORDER_RADIUS } from '../componentStyles';
import { HAIRLINE_THICKNESS } from '../../constants/layout';
import ListItemRow from '../ListItemRow';
import AmountText from '../AmountText';
import SelectionCheckbox from '../SelectionCheckbox';
import type { AccountWithBalance } from '../../utils/accountSort';
import { FONT_SIZES } from '../../constants/fontSizes';
import { SPACING } from '../../constants/spacing';
import { FONT_WEIGHTS } from '../../constants/fontWeights';

interface Props {
  item: AccountWithBalance;
  isBalanceHidden: boolean;
  selectMode: boolean;
  selected: boolean;
  onPress: () => void;
}

export default function AccountListRow({ item, isBalanceHidden, selectMode, selected, onPress }: Props) {
  const { activeColors: c, config } = useConfig();
  const fs = useFontSize();

  const isTotal = isTotalAccount(item);
  const selectable = !isTotal;

  return (
    <>
      <ListItemRow
        title={getDisplayAccountName(item)}
        titleSize={FONT_SIZES.label}
        subtitle={item.description ? getDisplayAccountDescription(item) : undefined}
        subtitleLines={3}
        icon={item.icon}
        color={item.color}
        shape={badgeShapeFor(config, BADGE_KINDS.account)}
        badgeSize={44}
        badgeIconSize={ICON_SIZES.large}
        badgeRadius={12}
        badgeAlpha={ALPHA_CHIP}
        accessibilityRole={selectMode && selectable ? 'checkbox' : undefined}
        accessibilityState={selectMode && selectable ? { checked: selected } : undefined}
        leading={selectMode && selectable ? <SelectionCheckbox selected={selected} /> : undefined}
        middle={(
          <AmountText
            text={isBalanceHidden
              ? HIDDEN_BALANCE
              : formatSignedCurrency(item.balance, config.currency, config.decimalSeparator)}
            size={fs(FONT_SIZES.label)}
            color={isBalanceHidden ? c.textSecondary : (item.balance >= 0 ? c.green : c.red)}
            style={styles.accountBalance}
          />
        )}
        style={[
          styles.accountRow,
          { backgroundColor: isTotal ? withAlpha(c.primary, ALPHA_FAINT) : c.surface },
        ]}
        onPress={onPress}
        accessibilityLabel={`${getDisplayAccountName(item)} ${isBalanceHidden ? HIDDEN_BALANCE : formatAmount(item.balance, config)}`}
      />
      {isTotal && <View style={[styles.separator, { backgroundColor: withAlpha(c.primary, ALPHA_STRONG) }]} />}
    </>
  );
}

const styles = StyleSheet.create({
  accountRow: {
    borderRadius: CARD_BORDER_RADIUS,
    marginBottom: SPACING.smMid,
    padding: SPACING.mdMid,
  },
  separator: {
    height: HAIRLINE_THICKNESS,
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.smMid,
  },
  accountBalance: {
    fontWeight: FONT_WEIGHTS.bold,
    alignSelf: 'flex-end',
    marginTop: SPACING.xxs,
  },
});
