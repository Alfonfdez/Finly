import { View, StyleSheet } from 'react-native';
import { useConfig } from '../../context/ConfigContext';
import { t } from '../../i18n';
import { CONTROLS_GROUP_TOP_GAP, BORDER_WIDTH } from '../componentStyles';
import AccountTrigger from '../AccountTrigger';
import RecurringStatusChip from '../RecurringStatusChip';
import SortToggle from '../SortToggle';
import { recurringSortFields } from '../../utils/sortFields';
import SortRow from '../SortRow';
import type { AccountWithBalance } from '../../utils/accountSort';
import type { RecurringSortBy, RecurringStatus, SortDirection } from '../../constants/types';
import { SPACING } from '../../constants/spacing';

interface Props {
  selectedAccountId: number | undefined;
  accountsWithBalance: AccountWithBalance[];
  onOpenAccount: () => void;
  statusFilter: RecurringStatus[];
  onStatusFilterChange: (next: RecurringStatus[]) => void;
  sortBy: RecurringSortBy;
  sortDirection: SortDirection;
  onToggleSort: (field: RecurringSortBy) => void;
  onToggleDirection: () => void;
}

export default function RecurringControls({
  selectedAccountId,
  accountsWithBalance,
  onOpenAccount,
  statusFilter,
  onStatusFilterChange,
  sortBy,
  sortDirection,
  onToggleSort,
  onToggleDirection,
}: Props) {
  const { activeColors: c } = useConfig();
  const labels = t();

  return (
    <View style={[styles.controls, { borderBottomColor: c.border }]}>
      <AccountTrigger
        accountId={selectedAccountId}
        accounts={accountsWithBalance}
        onPress={onOpenAccount}
      />

      <View style={CONTROLS_GROUP_TOP_GAP}>
        <RecurringStatusChip selected={statusFilter} onChange={onStatusFilterChange} />
      </View>

      <SortRow>
        <SortToggle
          fields={recurringSortFields(labels)}
          sortBy={sortBy}
          direction={sortDirection}
          onToggleSort={onToggleSort}
          onToggleDirection={onToggleDirection}
        />
      </SortRow>
    </View>
  );
}

const styles = StyleSheet.create({
  controls: {
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderBottomWidth: BORDER_WIDTH.hairline,
    gap: SPACING.sm,
  },
});
