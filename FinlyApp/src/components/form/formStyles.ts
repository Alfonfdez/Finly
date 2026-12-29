import { StyleSheet } from 'react-native';
import { BUTTON_BORDER_RADIUS, BORDER_WIDTH } from '../componentStyles';
import { SPACING } from '../../constants/spacing';
import { FONT_WEIGHTS } from '../../constants/fontWeights';

const TEXT_AREA_MIN_HEIGHT = 80;

export const formStyles = StyleSheet.create({
  firstSection: { marginTop: 0 },
  input: { borderWidth: BORDER_WIDTH.hairline, borderRadius: BUTTON_BORDER_RADIUS, padding: SPACING.md },
  textArea: { minHeight: TEXT_AREA_MIN_HEIGHT },
  counter: { textAlign: 'right', marginTop: SPACING.xs, marginBottom: SPACING.xs },
  button: { paddingVertical: SPACING.mdMid, borderRadius: BUTTON_BORDER_RADIUS, alignItems: 'center', borderWidth: BORDER_WIDTH.hairline, borderColor: 'transparent' },
  buttonText: { fontWeight: FONT_WEIGHTS.semibold },
  scrollView: { flex: 1 },
  scrollContent: { paddingHorizontal: SPACING.lg, paddingTop: SPACING.lg, paddingBottom: 112 },
});
