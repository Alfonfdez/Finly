import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import type { ReactNode } from 'react';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { withAlpha } from '../utils/color';
import { ariaPressed } from '../utils/accessibility';
import { BUTTON_BORDER_RADIUS, PRESSED_OPACITY, BORDER_WIDTH } from './componentStyles';
import { FONT_SIZES } from '../constants/fontSizes';
import { SPACING } from '../constants/spacing';
import { FONT_WEIGHTS } from '../constants/fontWeights';
import { ALPHA_SELECTED } from '../constants/alpha';

export type Option<T extends string = string> = { label: string; value: T; icon?: ReactNode };

interface Props<T extends string> {
  options: Option<T>[];
  selected: T;
  onSelect: (value: T) => void;
}

export default function SelectorInline<T extends string>({ options, selected, onSelect }: Props<T>) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  return (
    <View style={styles.options}>
      {options.map(op => {
        const isSelected = op.value === selected;
        return (
          <TouchableOpacity
            key={String(op.value)}
            style={[
              styles.option,
              {
                borderColor: isSelected ? c.primary : c.border,
                backgroundColor: isSelected ? withAlpha(c.primary, ALPHA_SELECTED) : 'transparent',
              },
            ]}
            onPress={() => onSelect(op.value)}
            activeOpacity={PRESSED_OPACITY}
            accessibilityRole="button"
            accessibilityState={{ selected: isSelected }}
            {...ariaPressed(isSelected)}
          >
            {op.icon && <View style={styles.iconWrap}>{op.icon}</View>}
            <Text style={[styles.optionText, { color: isSelected ? c.primary : c.text, fontSize: fs(FONT_SIZES.body) }]} numberOfLines={1}>
              {op.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const ICON_WRAP_HEIGHT = 20;

const styles = StyleSheet.create({
  options: { flexDirection: 'row', gap: SPACING.sm },
  option: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.xsMid,
    paddingVertical: SPACING.smMid,
    paddingHorizontal: SPACING.sm,
    borderWidth: BORDER_WIDTH.hairline,
    borderRadius: BUTTON_BORDER_RADIUS,
  },
  optionText: { fontWeight: FONT_WEIGHTS.semibold },
  iconWrap: { height: ICON_WRAP_HEIGHT, justifyContent: 'center', alignItems: 'center' },
});
