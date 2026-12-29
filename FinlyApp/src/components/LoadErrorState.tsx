import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { t } from '../i18n';
import { ICONS, ICON_SIZES } from '../constants/icons';
import { BUTTON_BORDER_RADIUS } from './componentStyles';
import { FONT_SIZES } from '../constants/fontSizes';
import { SPACING } from '../constants/spacing';
import { FONT_WEIGHTS } from '../constants/fontWeights';

const LOAD_ERROR_ICON = ICONS.offline;

interface Props {
  onRetry: () => void;
}

/** Shared retry state for a failed screen load. */
export default function LoadErrorState({ onRetry }: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = t();

  return (
    <View style={styles.container}>
      <Ionicons name={LOAD_ERROR_ICON} size={ICON_SIZES.error} color={c.textSecondary} />
      <Text style={[styles.title, { color: c.text, fontSize: fs(FONT_SIZES.heading) }]}>{labels.error_title}</Text>
      <Text style={[styles.message, { color: c.textSecondary, fontSize: fs(FONT_SIZES.body) }]}>
        {labels.error_generic}
      </Text>
      <TouchableOpacity
        style={[styles.button, { backgroundColor: c.primary }]}
        onPress={onRetry}
        accessibilityRole="button"
      >
        <Text style={[styles.buttonText, { color: c.background, fontSize: fs(FONT_SIZES.body) }]}>
          {labels.error_boundary_retry}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xxxl,
    gap: SPACING.md,
  },
  title: {
    fontWeight: FONT_WEIGHTS.bold,
    textAlign: 'center',
  },
  message: {
    textAlign: 'center',
    marginBottom: SPACING.sm,
  },
  button: {
    paddingHorizontal: SPACING.xxl,
    paddingVertical: SPACING.md,
    borderRadius: BUTTON_BORDER_RADIUS,
  },
  buttonText: {
    fontWeight: FONT_WEIGHTS.semibold,
  },
});
