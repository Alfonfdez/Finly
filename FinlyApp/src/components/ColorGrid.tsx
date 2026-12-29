import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { WHITE, TRANSPARENT } from '../constants/themes';
import { QUICK_COLORS } from '../constants/colors';
import { ICONS, ICON_SIZES } from '../constants/icons';
import { useConfig } from '../context/ConfigContext';
import { ariaPressed } from '../utils/accessibility';
import { t } from '../i18n';
import { SPACING } from '../constants/spacing';
import { BORDER_WIDTH, PILL_RADIUS, SMALL_CONTROL_SIZE } from './componentStyles';

interface Props {
  selectedColor: string | null;
  customColor: string | null;
  onSelect: (color: string) => void;
  onOpenPicker: () => void;
}

export default function ColorGrid({ selectedColor, customColor, onSelect, onOpenPicker }: Props) {
  const { activeColors: c } = useConfig();
  const labels = t();

  return (
    <View style={styles.row}>
      {QUICK_COLORS.map((color) => {
        const isSelected = selectedColor === color;
        return (
          <TouchableOpacity
            key={color}
            style={[
              styles.circle,
              { backgroundColor: color },
              isSelected && { borderWidth: BORDER_WIDTH.heavy, borderColor: c.text },
            ]}
            onPress={() => onSelect(color)}
            accessibilityRole="button"
            accessibilityLabel={color}
            accessibilityState={{ selected: isSelected }}
            {...ariaPressed(isSelected)}
          >
            {isSelected && (
              <Ionicons name={ICONS.check} size={ICON_SIZES.inline} color={WHITE} />
            )}
          </TouchableOpacity>
        );
      })}
      {customColor && (
        <TouchableOpacity
          style={[
            styles.circle,
            { backgroundColor: customColor },
            selectedColor === customColor && { borderWidth: BORDER_WIDTH.heavy, borderColor: c.text },
          ]}
          onPress={() => onSelect(customColor)}
          accessibilityRole="button"
          accessibilityLabel={customColor}
          accessibilityState={{ selected: selectedColor === customColor }}
          {...ariaPressed(selectedColor === customColor)}
        >
          {selectedColor === customColor && (
            <Ionicons name={ICONS.check} size={ICON_SIZES.inline} color={WHITE} />
          )}
        </TouchableOpacity>
      )}
      <TouchableOpacity
        style={[styles.circle, { backgroundColor: c.textSecondary }]}
        onPress={onOpenPicker}
        accessibilityRole="button"
        accessibilityLabel={labels.color_grid_more}
      >
        <Ionicons name={ICONS.add} size={ICON_SIZES.action} color={WHITE} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.smMid,
    alignItems: 'center',
  },
  circle: {
    width: SMALL_CONTROL_SIZE,
    height: SMALL_CONTROL_SIZE,
    borderRadius: PILL_RADIUS,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: BORDER_WIDTH.thick,
    borderColor: TRANSPARENT,
  },
});
