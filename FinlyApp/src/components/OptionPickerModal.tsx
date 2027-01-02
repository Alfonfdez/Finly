import { useState, useCallback, useMemo } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { useResetOnOpen } from '../hooks/useResetOnOpen';
import { t } from '../i18n';
import { matchesAllTerms } from '../utils/search';
import ModalShell from './ModalShell';
import ModalHeader from './ModalHeader';
import ListItemRow from './ListItemRow';
import OptionPickerSearchField from './settings/OptionPickerSearchField';
import ModalFooter from './ModalFooter';
import RadioButton from './RadioButton';
import { RADIO_BUTTON_SIZE } from './componentStyles';
import type { Option } from './SelectorInline';
import type { IconName } from '../constants/types';
import { ICONS } from '../constants/icons';
import { FONT_SIZES } from '../constants/fontSizes';
import { SPACING } from '../constants/spacing';

interface Props<T extends string> {
  visible: boolean;
  title: string;
  icon?: IconName;
  options: Option<T>[];
  selected: T;
  onSelect: (value: T) => void;
  onClose: () => void;
  searchable?: boolean;
}

export default function OptionPickerModal<T extends string>({
  visible,
  title,
  icon = ICONS.personalization,
  options,
  selected,
  onSelect,
  onClose,
  searchable,
}: Props<T>) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = t();
  const [tempValue, setTempValue] = useState<T | null>(null);
  const [search, setSearch] = useState('');

  const isSearchable = searchable ?? options.length > 10;

  const resetOnOpen = useCallback(() => {
    setTempValue(selected);
    setSearch('');
  }, [selected]);
  useResetOnOpen(visible, resetOnOpen);

  const filtered = useMemo(() => {
    if (!search.trim()) return options;
    return options.filter(op => matchesAllTerms(search, op.label));
  }, [options, search]);

  const canConfirm =
    tempValue !== null
    && tempValue !== selected
    && filtered.some(option => option.value === tempValue);

  const handleConfirm = useCallback(() => {
    if (!canConfirm || tempValue === null) return;
    onSelect(tempValue);
    onClose();
  }, [canConfirm, tempValue, onSelect, onClose]);

  const keyExtractor = useCallback((item: Option<T>) => String(item.value), []);

  const renderOption = useCallback((item: Option<T>) => {
    const isSelected = item.value === tempValue;
    return (
      <ListItemRow
        key={keyExtractor(item)}
        title={item.label}
        leading={
          <View style={styles.leadingRow}>
            <RadioButton selected={isSelected} size={RADIO_BUTTON_SIZE} borderColor={c.textSecondary} />
            {item.icon && <View style={styles.iconWrap}>{item.icon}</View>}
          </View>
        }
        divider
        style={styles.row}
        onPress={() => setTempValue(item.value)}
      />
    );
  }, [tempValue, c, keyExtractor]);

  return (
    <ModalShell visible={visible} onClose={onClose} maxHeight="85%">
      <ModalHeader title={title} icon={icon} />
      {isSearchable && (
        <OptionPickerSearchField value={search} onChangeText={setSearch} />
      )}
      {filtered.length === 0 ? (
        <Text style={[styles.empty, { color: c.textSecondary, fontSize: fs(FONT_SIZES.body) }]}>
          {labels.settings_picker_no_results}
        </Text>
      ) : (
        <ScrollView keyboardShouldPersistTaps="handled" style={styles.list}>
          {filtered.map(renderOption)}
        </ScrollView>
      )}
      <ModalFooter
        cancelLabel={labels.cancel}
        confirmLabel={labels.transactions_confirm}
        confirmDisabled={!canConfirm}
        onCancel={onClose}
        onConfirm={handleConfirm}
      />
    </ModalShell>
  );
}

const styles = StyleSheet.create({
  list: { flexGrow: 0, flexShrink: 1 },
  row: { paddingHorizontal: 0 },
  leadingRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  iconWrap: { justifyContent: 'center', alignItems: 'center' },
  empty: { textAlign: 'center', paddingVertical: SPACING.xxl },
});
