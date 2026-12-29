import { useCallback, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { useResetOnOpen } from '../hooks/useResetOnOpen';
import { t } from '../i18n';
import { RECURRING_STATUSES, type RecurringStatus } from '../constants/types';
import { ICONS, ICON_SIZES } from '../constants/icons';
import ModalShell from './ModalShell';
import ModalHeader from './ModalHeader';
import ModalFooter from './ModalFooter';
import CheckboxRow from './settings/CheckboxRow';
import { CHIP_BORDER_RADIUS } from './componentStyles';
import { FONT_SIZES } from '../constants/fontSizes';
import { SPACING } from '../constants/spacing';
import { FONT_WEIGHTS } from '../constants/fontWeights';
import { CHIP_TEXT_MAX_WIDTH } from '../constants/layout';

interface Props {
  /** Selected statuses; an empty list means "All". */
  selected: RecurringStatus[];
  onChange: (selected: RecurringStatus[]) => void;
}

const ALL_STATUSES: RecurringStatus[] = [
  RECURRING_STATUSES.active,
  RECURRING_STATUSES.paused,
  RECURRING_STATUSES.ended,
];

/**
 * Recurring-screen status filter: a chip that opens a compact multi-select modal
 * (All / Active / Paused / Ended). "All" and the concrete statuses are mutually
 * exclusive; picking every status collapses back to "All".
 */
export default function RecurringStatusChip({ selected, onChange }: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = t();
  const [visible, setVisible] = useState(false);
  const [temp, setTemp] = useState<RecurringStatus[]>(selected);

  const statusLabels: Record<RecurringStatus, string> = {
    active: labels.recurring_active,
    paused: labels.recurring_paused,
    ended: labels.recurring_ended,
  };

  const resetOnOpen = useCallback(() => setTemp(selected), [selected]);
  useResetOnOpen(visible, resetOnOpen);

  const allSelected = selected.length === 0;
  const chipLabel = allSelected
    ? labels.tab_all
    : ALL_STATUSES.filter(status => selected.includes(status)).map(status => statusLabels[status]).join(' + ');

  const toggleStatus = (status: RecurringStatus) => {
    setTemp(prev => {
      if (prev.includes(status)) return prev.filter(s => s !== status);
      const next = [...prev, status];
      return next.length === ALL_STATUSES.length ? [] : next;
    });
  };

  const apply = () => {
    onChange(temp);
    setVisible(false);
  };

  return (
    <>
      <TouchableOpacity
        style={[styles.chip, { backgroundColor: c.surface }]}
        onPress={() => setVisible(true)}
        accessibilityRole="button"
        accessibilityLabel={chipLabel}
      >
        <Ionicons name={ICONS.filter} size={ICON_SIZES.inline} color={c.primary} />
        <Text style={[styles.chipText, { color: c.text, fontSize: fs(FONT_SIZES.compact) }]} numberOfLines={1}>
          {chipLabel}
        </Text>
        <Ionicons name={ICONS.chevronDown} size={ICON_SIZES.inline} color={c.textSecondary} />
      </TouchableOpacity>

      <ModalShell visible={visible} onClose={() => setVisible(false)} maxHeight="70%">
        <ModalHeader title={labels.recurring_status_title} icon={ICONS.filter} />
        <View style={styles.options}>
          <CheckboxRow checked={temp.length === 0} onToggle={() => setTemp([])} label={labels.tab_all} />
          {ALL_STATUSES.map(status => (
            <CheckboxRow
              key={status}
              checked={temp.includes(status)}
              onToggle={() => toggleStatus(status)}
              label={statusLabels[status]}
            />
          ))}
        </View>
        <ModalFooter
          cancelLabel={labels.cancel}
          confirmLabel={temp.length === 0 ? labels.filter_apply_all : labels.filter_apply(temp.length)}
          onCancel={() => setVisible(false)}
          onConfirm={apply}
        />
      </ModalShell>
    </>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xsMid,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xsMid,
    borderRadius: CHIP_BORDER_RADIUS,
  },
  chipText: {
    fontWeight: FONT_WEIGHTS.medium,
    maxWidth: CHIP_TEXT_MAX_WIDTH,
  },
  options: {
    marginTop: SPACING.xs,
  },
});
