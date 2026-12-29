import { StyleSheet } from 'react-native';
import { CARD_BORDER_RADIUS } from '../componentStyles';
import { SPACING } from '../../constants/spacing';
import { FONT_WEIGHTS } from '../../constants/fontWeights';
import { LETTER_SPACING } from '../../constants/typography';

export const settingsStyles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: SPACING.lg },
  section: {
    fontWeight: FONT_WEIGHTS.semibold,
    textTransform: 'uppercase',
    letterSpacing: LETTER_SPACING.section,
    marginTop: SPACING.xl,
    marginBottom: SPACING.sm,
    paddingHorizontal: SPACING.xs,
  },
  card: { borderRadius: CARD_BORDER_RADIUS, padding: SPACING.lg, marginBottom: SPACING.sm },
  label: { fontWeight: FONT_WEIGHTS.semibold, marginBottom: SPACING.smMid },
});
