import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { t } from '../i18n';
import { darkColors, WHITE } from '../constants/themes';
import { SPACING } from '../constants/spacing';
import { FONT_SIZES } from '../constants/fontSizes';
import { BUTTON_BORDER_RADIUS } from './componentStyles';
import { FONT_WEIGHTS } from '../constants/fontWeights';

interface Props {
  onRetry: () => void;
}

export default function WebTabBlocked({ onRetry }: Props) {
  const labels = t();

  return (
    <View style={styles.container} accessibilityRole="alert">
      <Text style={styles.title}>{labels.web_tab_blocked_title}</Text>
      <Text style={styles.message}>{labels.web_tab_blocked_message}</Text>
      <TouchableOpacity
        style={styles.button}
        onPress={onRetry}
        accessibilityRole="button"
        accessibilityLabel={labels.error_boundary_retry}
      >
        <Text style={styles.buttonText}>{labels.error_boundary_retry}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SPACING.xxl,
    gap: SPACING.smMid,
    backgroundColor: darkColors.background,
  },
  title: {
    color: WHITE,
    fontSize: FONT_SIZES.heading,
    fontWeight: FONT_WEIGHTS.bold,
    textAlign: 'center',
  },
  message: {
    color: darkColors.textSecondary,
    fontSize: FONT_SIZES.body,
    textAlign: 'center',
  },
  button: {
    marginTop: SPACING.sm,
    paddingHorizontal: SPACING.xxl,
    paddingVertical: SPACING.md,
    borderRadius: BUTTON_BORDER_RADIUS,
    backgroundColor: darkColors.primary,
  },
  buttonText: {
    color: darkColors.background,
    fontSize: FONT_SIZES.label,
    fontWeight: FONT_WEIGHTS.semibold,
  },
});
