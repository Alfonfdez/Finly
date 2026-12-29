import { useState } from 'react';
import { View, TouchableOpacity, StyleSheet, type LayoutChangeEvent } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { CONFIG_ICON_SHAPES, type ConfigIconShape, type IconName } from '../constants/types';
import { ICON_SIZES } from '../constants/icons';
import { withAlpha } from '../utils/color';
import { ariaPressed } from '../utils/accessibility';
import { TRANSPARENT } from '../constants/themes';
import { TEST_IDS } from '../constants/testIds';
import { PILL_RADIUS, BORDER_WIDTH } from './componentStyles';
import { SPACING } from '../constants/spacing';
import { ALPHA_HIGHLIGHT } from '../constants/alpha';

const GRID_COLS = 4;
const GRID_GAP = 12;

interface Props {
  icons: readonly IconName[];
  selectedIcon: string | null;
  selectedColor?: string | null;
  shape: ConfigIconShape;
  onSelect: (icon: string) => void;
}

export default function IconGrid({ icons, selectedIcon, selectedColor = null, shape, onSelect }: Props) {
  const { activeColors: c } = useConfig();
  const [cellSize, setCellSize] = useState(0);
  const round = shape === CONFIG_ICON_SHAPES.circle;

  const onGridLayout = (e: LayoutChangeEvent) => {
    const gridWidth = e.nativeEvent.layout.width;
    setCellSize(Math.floor((gridWidth - (GRID_COLS - 1) * GRID_GAP) / GRID_COLS));
  };

  return (
    <View style={styles.grid} testID={TEST_IDS.iconGrid} onLayout={onGridLayout}>
      {cellSize > 0 && icons.map((icon) => {
        const isSelected = selectedIcon === icon;
        const iconColor = isSelected && selectedColor ? selectedColor : (isSelected ? c.primary : c.textSecondary);
        const bgColor = isSelected && selectedColor ? withAlpha(selectedColor, ALPHA_HIGHLIGHT) : (isSelected ? withAlpha(c.primary, ALPHA_HIGHLIGHT) : c.surface);
        const borderColor = isSelected ? (selectedColor || c.primary) : TRANSPARENT;
        return (
          <TouchableOpacity
            key={icon}
            style={[
              styles.item,
              { width: cellSize, height: cellSize, borderRadius: round ? PILL_RADIUS : 12 },
              { backgroundColor: bgColor },
              isSelected && { borderWidth: BORDER_WIDTH.thick, borderColor },
            ]}
            onPress={() => onSelect(icon)}
            accessibilityRole="button"
            accessibilityLabel={icon}
            accessibilityState={{ selected: isSelected }}
            {...ariaPressed(isSelected)}
          >
            <Ionicons name={icon} size={ICON_SIZES.large} color={iconColor} />
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: GRID_GAP,
  },
  item: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.sm,
  },
});
