import { ScrollView, StyleSheet } from 'react-native';
import { t } from '../../i18n';
import { isWeb } from '../../utils/platform';
import { CONTROLS_GROUP_TOP_GAP } from '../componentStyles';
import { SPACING } from '../../constants/spacing';
import AccountTrigger from '../AccountTrigger';
import RecurringViewChip from '../RecurringViewChip';
import SortRow from '../SortRow';
import SortToggle from '../SortToggle';
import { transactionSortFields } from '../../utils/sortFields';
import type { Account } from '../../database/types';
import type { RecurringView, SortBy, SortDirection } from '../../constants/types';

interface Props {
  selectedAccountId: number | undefined;
  accountsWithBalance: (Account & { balance: number })[];
  onOpenAccount: () => void;
  recurringView: RecurringView;
  onChangeRecurringView: (view: RecurringView) => void;
  sortBy: SortBy;
  sortDirection: SortDirection;
  onToggleSort: (field: SortBy) => void;
  onToggleDirection: () => void;
}

export default function TransactionsControls({
  selectedAccountId,
  accountsWithBalance,
  onOpenAccount,
  recurringView,
  onChangeRecurringView,
  sortBy,
  sortDirection,
  onToggleSort,
  onToggleDirection,
}: Props) {
  const labels = t();

  return (
    <>
      <AccountTrigger
        accountId={selectedAccountId}
        accounts={accountsWithBalance}
        onPress={onOpenAccount}
      />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={isWeb}
        style={[styles.controlsRow, CONTROLS_GROUP_TOP_GAP]}
        contentContainerStyle={[styles.controlsRowContent, isWeb && styles.controlsRowWebContent]}
      >
        <RecurringViewChip value={recurringView} onChange={onChangeRecurringView} />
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
});
