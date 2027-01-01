import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { t } from '../../i18n';
import { formatSignedCurrency, HIDDEN_BALANCE } from '../../utils/currencyFormat';
import { isWeb } from '../../utils/platform';
import { CONTROLS_GROUP_TOP_GAP, CHIP_BORDER_RADIUS } from '../componentStyles';
import { ICONS, ICON_SIZES } from '../../constants/icons';
import { TEST_IDS } from '../../constants/testIds';
import AccountTrigger from '../AccountTrigger';
import AmountText from '../AmountText';
import EyeToggle from '../EyeToggle';
import SortToggle from '../SortToggle';
import { transactionSortFields } from '../../utils/sortFields';
import SortRow from '../SortRow';
import RecurringViewChip from '../RecurringViewChip';
import type { AccountWithBalance } from '../../utils/accountSort';
import type { RecurringView, SortBy, SortDirection } from '../../constants/types';
import { FONT_SIZES } from '../../constants/fontSizes';
import { SPACING } from '../../constants/spacing';
import { FONT_WEIGHTS } from '../../constants/fontWeights';
import { CHIP_TEXT_MAX_WIDTH } from '../../constants/layout';

interface Props {
  selectedAccountId: number | undefined;
  openAccountModal: () => void;
  accountBalance: number;
  accountsWithBalance: AccountWithBalance[];
  recurringView: RecurringView;
  onRecurringViewChange: (view: RecurringView) => void;
  categoryButtonLabel: string;
  onOpenCategoryFilter: () => void;
  sortBy: SortBy;
  sortDirection: SortDirection;
  onToggleSort: (field: SortBy) => void;
  onToggleDirection: () => void;
  isBalanceHidden: boolean;
  onToggleBalance: () => void;
}

export default function AllTransactionsControls({
  selectedAccountId,
  openAccountModal,
  accountBalance,
  accountsWithBalance,
  recurringView,
  onRecurringViewChange,
  categoryButtonLabel,
  onOpenCategoryFilter,
  sortBy,
  sortDirection,
  onToggleSort,
  onToggleDirection,
  isBalanceHidden,
  onToggleBalance,
}: Props) {
  const { activeColors: c, config } = useConfig();
  const fs = useFontSize();
  const labels = t();

  return (
    <>
      <AccountTrigger
        accountId={selectedAccountId}
        accounts={accountsWithBalance}
        onPress={openAccountModal}
      />
      <View style={styles.balanceRow}>
        <AmountText
          text={isBalanceHidden ? HIDDEN_BALANCE : formatSignedCurrency(accountBalance, config.currency, config.decimalSeparator)}
          size={fs(FONT_SIZES.balance)}
          color={isBalanceHidden ? c.textSecondary : accountBalance >= 0 ? c.green : c.red}
          style={styles.accountBalance}
        />
        <EyeToggle isHidden={isBalanceHidden} onToggle={onToggleBalance} color={c.textSecondary} />
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={isWeb}
        style={[styles.controlsRow, CONTROLS_GROUP_TOP_GAP]}
        contentContainerStyle={[styles.controlsRowContent, isWeb && styles.controlsRowWebContent]}
      >
        <RecurringViewChip value={recurringView} onChange={onRecurringViewChange} />
        <TouchableOpacity
          style={[styles.categoryButton, { backgroundColor: c.surface }]}
          onPress={onOpenCategoryFilter}
          testID={TEST_IDS.allTransactionsCategoryFilter}
          accessibilityRole="button"
          accessibilityLabel={categoryButtonLabel}
        >
          <Ionicons name={ICONS.grid} size={ICON_SIZES.inline} color={c.primary} />
          <Text style={[styles.categoryButtonText, { color: c.text, fontSize: fs(FONT_SIZES.compact) }]} numberOfLines={1}>
            {categoryButtonLabel}
          </Text>
          <Ionicons name={ICONS.chevronDown} size={ICON_SIZES.inline} color={c.textSecondary} />
        </TouchableOpacity>
      </ScrollView>
      <SortRow>
        <SortToggle
          fields={transactionSortFields(labels)}
          sortBy={sortBy}
          direction={sortDirection}
          onToggleSort={onToggleSort}
          onToggleDirection={onToggleDirection}
        />
      </SortRow>
    </>
  );
}

const styles = StyleSheet.create({
  balanceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    alignSelf: 'center',
  },
  accountBalance: { fontWeight: FONT_WEIGHTS.bold },
  controlsRow: {
    alignSelf: 'stretch',
  },
  controlsRowContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  controlsRowWebContent: {
    paddingBottom: SPACING.sm,
  },
  categoryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xsMid,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xsMid,
    borderRadius: CHIP_BORDER_RADIUS,
  },
  categoryButtonText: {
    fontWeight: FONT_WEIGHTS.medium,
    maxWidth: CHIP_TEXT_MAX_WIDTH,
  },
});
