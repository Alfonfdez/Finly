import { type ReactNode } from 'react';
import { View, Text, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { SECTION_GAP } from '../componentStyles';
import type { IconName } from '../../constants/types';
import { ICON_SIZES } from '../../constants/icons';
import { FONT_SIZES } from '../../constants/fontSizes';
import { FONT_WEIGHTS } from '../../constants/fontWeights';
import { SPACING } from '../../constants/spacing';

interface Props {
  title: string;
  icon: IconName;
  right?: ReactNode;
  style?: StyleProp<ViewStyle>;
}

export default function FormSectionHeader({ title, icon, right, style }: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();

  return (
    <View style={[styles.row, style]}>
      <Ionicons
        name={icon}
        size={ICON_SIZES.body}
        color={c.text}
        accessible={false}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      />
      <Text accessibilityRole="header" style={[styles.title, { color: c.text, fontSize: fs(FONT_SIZES.label) }]}>{title}</Text>
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xsMid,
    marginTop: SECTION_GAP,
    marginBottom: SPACING.smMid,
  },
  title: {
    flex: 1,
    fontWeight: FONT_WEIGHTS.semibold,
  },
});
