import { StyleSheet } from 'react-native';
import { CARD_BORDER_RADIUS } from '../componentStyles';
import { SPACING } from '../../constants/spacing';

export const settingsStyles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: SPACING.lg },
  section: {
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginTop: 20,
    marginBottom: SPACING.sm,
    paddingHorizontal: SPACING.xs,
  },
  card: { borderRadius: CARD_BORDER_RADIUS, padding: SPACING.lg, marginBottom: SPACING.sm },
  label: { fontWeight: '600', marginBottom: 10 },
});
