import { View, Text, StyleSheet } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { withAlpha } from '../utils/color';
import { MODAL_BORDER_RADIUS } from './componentStyles';
import { FONT_SIZES } from '../constants/fontSizes';
import { FONT_WEIGHTS } from '../constants/fontWeights';
import { SPACING } from '../constants/spacing';
import { ALPHA_CHIP } from '../constants/alpha';

interface TagChipProps {
  label: string;
  variant?: TagChipVariant;
  size?: number;
}

export const TAG_CHIP_VARIANTS = {
  primary: 'primary',
  neutral: 'neutral',
} as const;

export type TagChipVariant = (typeof TAG_CHIP_VARIANTS)[keyof typeof TAG_CHIP_VARIANTS];

export default function TagChip({ label, variant = TAG_CHIP_VARIANTS.primary, size = FONT_SIZES.tiny }: TagChipProps) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const isPrimary = variant === TAG_CHIP_VARIANTS.primary;

  return (
    <View style={[styles.chip, { backgroundColor: isPrimary ? withAlpha(c.primary, ALPHA_CHIP) : c.surface }]}>
      <Text style={[styles.text, { color: isPrimary ? c.primary : c.textSecondary, fontSize: fs(size) }]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: SPACING.xsMid,
    paddingVertical: SPACING.xxs,
    borderRadius: MODAL_BORDER_RADIUS,
    // Never wider than the container: an over-long name ellipsizes (numberOfLines)
    // instead of overflowing and being clipped by the card.
    maxWidth: '100%',
    flexShrink: 1,
  },
  text: {
    fontWeight: FONT_WEIGHTS.medium,
    flexShrink: 1,
  },
});
