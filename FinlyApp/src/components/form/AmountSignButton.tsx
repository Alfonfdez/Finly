import { Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { ariaPressed, ariaStateFrom } from '../../utils/accessibility';
import { BORDER_WIDTH, MUTED_OPACITY, PILL_RADIUS, SMALL_CONTROL_SIZE } from '../componentStyles';
import { FONT_SIZES } from '../../constants/fontSizes';
import { FONT_WEIGHTS } from '../../constants/fontWeights';

interface Props {
  isNegative: boolean;
  disabled: boolean;
  label: string;
  onPress: () => void;
}

export default function AmountSignButton({ isNegative, disabled, label, onPress }: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();

  return (
    <TouchableOpacity
      style={[
        styles.signButton,
        { backgroundColor: c.surface, borderColor: c.border },
        disabled && styles.signButtonDisabled,
      ]}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: isNegative, disabled }}
      {...ariaPressed(isNegative)}
      {...ariaStateFrom({ disabled })}
    >
      <Text style={[styles.signText, { color: c.primary, fontSize: fs(FONT_SIZES.heading) }]}>
        {isNegative ? '+' : '-'}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  signButton: {
    width: SMALL_CONTROL_SIZE,
    height: SMALL_CONTROL_SIZE,
    borderRadius: PILL_RADIUS,
    borderWidth: BORDER_WIDTH.hairline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  signButtonDisabled: {
    opacity: MUTED_OPACITY,
  },
  signText: {
    fontWeight: FONT_WEIGHTS.bold,
  },
});
