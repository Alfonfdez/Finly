/**
 * The 4px spacing grid used by every padding, margin and gap.
 *
 * Half-steps (2/6/10/14) and layout insets (44/112) stay literal on purpose:
 * they are optical adjustments, not scale steps.
 */
export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;
