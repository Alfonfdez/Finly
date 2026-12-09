import { StyleSheet } from 'react-native';
import { BUTTON_BORDER_RADIUS } from '../componentStyles';
import { SPACING } from '../../constants/spacing';

export const formStyles = StyleSheet.create({
  firstSection: { marginTop: 0 },
  input: { borderWidth: 1, borderRadius: BUTTON_BORDER_RADIUS, padding: SPACING.md },
  textArea: { minHeight: 80 },
  counter: { textAlign: 'right', marginTop: SPACING.xs, marginBottom: SPACING.xs },
  button: { paddingVertical: 14, borderRadius: BUTTON_BORDER_RADIUS, alignItems: 'center', borderWidth: 1, borderColor: 'transparent' },
  buttonText: { fontWeight: '600' },
  scrollView: { flex: 1 },
  scrollContent: { paddingHorizontal: SPACING.lg, paddingTop: SPACING.lg, paddingBottom: 112 },
});
