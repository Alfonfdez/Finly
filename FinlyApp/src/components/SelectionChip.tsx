import { memo } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { ICON_SIZES } from '../constants/icons';
import {
  SELECTION_CHIP_BORDER_WIDTH,
  SELECTION_CHIP_RADIUS,
  SELECTION_CHIP_SIZE,
} from './componentStyles';
import SelectionCheckbox from './SelectionCheckbox';

interface Props {
  selected: boolean;
  /** Square size of the chip. */
  size?: number;
  /** Checkbox glyph size inside the chip. */
  glyphSize?: number;
  style?: StyleProp<ViewStyle>;
}

/** The standard selection checkbox on a small surface chip, overlaid on tiles. */
function SelectionChip({
  selected,
  size = SELECTION_CHIP_SIZE,
  glyphSize = ICON_SIZES.action,
  style,
}: Props) {
  const { activeColors: c } = useConfig();

  return (
    <View
      style={[
        styles.chip,
        {
          width: size,
          height: size,
          backgroundColor: c.background,
          borderColor: c.border,
        },
        style,
      ]}
    >
      <SelectionCheckbox selected={selected} size={glyphSize} />
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    borderRadius: SELECTION_CHIP_RADIUS,
    borderWidth: SELECTION_CHIP_BORDER_WIDTH,
    alignItems: 'center',
    justifyContent: 'center',
    pointerEvents: 'none',
  },
});

export default memo(SelectionChip);
