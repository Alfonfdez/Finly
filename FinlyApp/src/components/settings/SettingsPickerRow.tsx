import { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import OptionPickerModal from '../OptionPickerModal';
import type { Option } from '../SelectorInline';
import { settingsStyles } from './settingsStyles';
import { CONTROL_BORDER_RADIUS, PRESSED_OPACITY, BORDER_WIDTH } from '../componentStyles';
import type { IconName } from '../../constants/types';
import { ICONS, ICON_SIZES } from '../../constants/icons';
import { FONT_SIZES } from '../../constants/fontSizes';
import { SPACING } from '../../constants/spacing';
import { FONT_WEIGHTS } from '../../constants/fontWeights';

interface SettingsPickerRowProps<T extends string> {
  label: string;
  options: Option<T>[];
  selected: T;
  onSelect: (value: T) => void;
  title: string;
  icon?: IconName;
  searchable?: boolean;
}

export default function SettingsPickerRow<T extends string>({
  label,
  options,
  selected,
  onSelect,
  title,
  icon,
  searchable,
}: SettingsPickerRowProps<T>) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const [visible, setVisible] = useState(false);

  const selectedOption = options.find(op => op.value === selected);

  return (
    <>
      <View style={[settingsStyles.card, { backgroundColor: c.surface }]}>
        <Text style={[settingsStyles.label, { color: c.text, fontSize: fs(FONT_SIZES.label) }]}>{label}</Text>
        <TouchableOpacity
          style={[styles.trigger, { borderColor: c.border }]}
          onPress={() => setVisible(true)}
          accessibilityRole="button"
          accessibilityLabel={`${label}: ${selectedOption?.label ?? selected}`}
          activeOpacity={PRESSED_OPACITY}
        >
          <Text style={[styles.triggerText, { color: c.text, fontSize: fs(FONT_SIZES.body) }]}>
            {selectedOption?.label ?? selected}
          </Text>
          <Ionicons name={ICONS.chevronDown} size={ICON_SIZES.action} color={c.textSecondary} />
        </TouchableOpacity>
      </View>
      <OptionPickerModal
        visible={visible}
        title={title}
        icon={icon}
        options={options}
        selected={selected}
        onSelect={onSelect}
        onClose={() => setVisible(false)}
        searchable={searchable}
      />
    </>
  );
}

const styles = StyleSheet.create({
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: BORDER_WIDTH.hairline,
    borderRadius: CONTROL_BORDER_RADIUS,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.smMid,
  },
  triggerText: { fontWeight: FONT_WEIGHTS.medium },
});
