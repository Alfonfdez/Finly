import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { ariaPressed } from '../../utils/accessibility';
import { BORDER_WIDTH, CHIP_BORDER_RADIUS } from '../componentStyles';
import { TEST_IDS } from '../../constants/testIds';
import { FONT_SIZES } from '../../constants/fontSizes';
import { SPACING } from '../../constants/spacing';
import { FONT_WEIGHTS } from '../../constants/fontWeights';
import type { CategoryFilterPreset } from '../../hooks/useCategoryFilterSelection';

interface Props {
  presets: CategoryFilterPreset[];
  isPresetActive: (ids: number[]) => boolean;
  onPress: (ids: number[]) => void;
}

export default function CategoryFilterPresets({ presets, isPresetActive, onPress }: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();

  const renderPreset = (preset: CategoryFilterPreset) => {
    const active = isPresetActive(preset.ids);
    return (
      <TouchableOpacity
        key={preset.key}
        style={[
          styles.presetChip,
          {
            backgroundColor: active ? c.primary : c.surface,
            borderWidth: active ? BORDER_WIDTH.none : BORDER_WIDTH.hairline,
            borderColor: c.border,
          },
        ]}
        onPress={() => onPress(preset.ids)}
        testID={`${TEST_IDS.categoryFilterPresetPrefix}-${preset.key}`}
        accessibilityRole="button"
        accessibilityState={{ selected: active }}
        {...ariaPressed(active)}
      >
        <Text
          style={{
            color: active ? c.background : c.text,
            fontSize: fs(FONT_SIZES.body),
            fontWeight: FONT_WEIGHTS.semibold,
          }}
        >
          {preset.label}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.presetsContainer}>
      <View style={styles.presetsRow}>
        {presets[0] && renderPreset(presets[0])}
      </View>
      {presets.length > 1 && (
        <View style={styles.presetsRow}>
          {presets.slice(1).map(preset => renderPreset(preset))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  presetsContainer: {
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  presetsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  presetChip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: CHIP_BORDER_RADIUS,
  },
});
