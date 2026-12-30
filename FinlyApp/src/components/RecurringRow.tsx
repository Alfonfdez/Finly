import { memo } from 'react';
import { View, StyleSheet } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { RECURRING_STATUSES, TRANSACTION_TYPES } from '../constants/types';
import { recurringStatus } from '../utils/recurrence';
import type { Category, RecurringRule } from '../database/types';
import RecurringRowInfo from './recurring/RecurringRowInfo';
import RecurringRowSide from './recurring/RecurringRowSide';
import { BORDER_WIDTH } from './componentStyles';
import { SPACING } from '../constants/spacing';

interface Props {
  rule: RecurringRule;
  category?: Category;
  count: number;
  /** Today as a date-only string (shared by the list to avoid recomputing per row). */
  today: string;
  onPress: () => void;
  onToggleActive: (value: boolean) => void;
  /** The pause/resume write is in flight: keep the switch from firing again. */
  busy?: boolean;
  selectMode?: boolean;
  selected?: boolean;
}

function RecurringRow({ rule, category, count, today, onPress, onToggleActive, busy = false, selectMode, selected }: Props) {
  const { activeColors: c } = useConfig();

  const isIncome = rule.type === TRANSACTION_TYPES.income;
  const status = recurringStatus(rule, today);
  const active = status === RECURRING_STATUSES.active;
  const ended = status === RECURRING_STATUSES.ended;

  return (
    <View style={[styles.row, { borderBottomColor: c.border }]}>
      <RecurringRowInfo
        rule={rule}
        category={category}
        count={count}
        isEnded={ended}
        onPress={onPress}
        selectMode={selectMode}
        selected={selected}
      />
      <RecurringRowSide
        rule={rule}
        isIncome={isIncome}
        isActive={active}
        isEnded={ended}
        busy={busy}
        selectMode={selectMode}
        onToggleActive={onToggleActive}
      />
    </View>
  );
}

export default memo(RecurringRow);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    borderBottomWidth: BORDER_WIDTH.hairline,
  },
});
