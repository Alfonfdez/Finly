import { StyleSheet } from 'react-native';
import { BUTTON_BORDER_RADIUS } from '../componentStyles';
import { SPACING } from '../../constants/spacing';
import { FONT_WEIGHTS } from '../../constants/fontWeights';

export const DISABLED_OPACITY = 0.3;

export const MIN_DATE = new Date(new Date().getFullYear(), 0, 1);

const MONTH_ROW_HEIGHT = 34;

export const calendarStyles = StyleSheet.create({
  container: { padding: SPACING.sm },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm, justifyContent: 'center' },
  gridItem: { width: '30%', aspectRatio: 1.2 },
  gridItemInner: { flex: 1, alignItems: 'center', justifyContent: 'center', borderRadius: BUTTON_BORDER_RADIUS },
  gridItemText: { fontWeight: FONT_WEIGHTS.medium, includeFontPadding: false, textAlignVertical: 'center' },
  monthRowSpacer: { height: MONTH_ROW_HEIGHT },
});
