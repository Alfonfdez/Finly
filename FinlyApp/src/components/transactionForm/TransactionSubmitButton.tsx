import { Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { ariaStateFrom } from '../../utils/accessibility';
import { BUTTON_BORDER_RADIUS, BORDER_WIDTH } from '../componentStyles';
import { ALPHA_DISABLED } from '../../constants/alpha';
import { withAlpha } from '../../utils/color';
import { FONT_SIZES } from '../../constants/fontSizes';
import { SPACING } from '../../constants/spacing';
import { FONT_WEIGHTS } from '../../constants/fontWeights';

interface Props {
  label: string;
  submitting: boolean;
  disabled: boolean;
  onPress: () => void;
}

export default function TransactionSubmitButton({ label, submitting, disabled, onPress }: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();

  return (
    <TouchableOpacity
      style={[
        styles.submitButton,
        { backgroundColor: disabled ? withAlpha(c.textSecondary, ALPHA_DISABLED) : c.primary },
      ]}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled, busy: submitting }}
      {...ariaStateFrom({ disabled, busy: submitting })}
    >
      <Text style={[styles.submitButtonText, { color: disabled ? c.text : c.background, fontSize: fs(FONT_SIZES.label) }]}>
        {submitting ? '...' : label}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  submitButton: {
    borderRadius: BUTTON_BORDER_RADIUS,
    paddingVertical: SPACING.mdMid,
    alignItems: 'center',
    marginTop: 0,
    borderWidth: BORDER_WIDTH.hairline,
    borderColor: 'transparent',
  },
  submitButtonText: {
    fontWeight: FONT_WEIGHTS.bold,
  },
});
