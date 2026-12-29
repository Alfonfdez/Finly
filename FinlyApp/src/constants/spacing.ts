/**
 * The spacing scale used by every padding, margin and gap.
 *
 * Mirrors Listly's vocabulary: the four-step grid plus the half-steps used for
 * optical adjustments, so no spacing property carries a raw number. Layout
 * insets (44/56/80/112/128) stay literal on purpose: they are component sizes,
 * not gaps.
 */
export const SPACING = {
  xxs: 2,
  xs: 4,
  xsMid: 6,
  sm: 8,
  smMid: 10,
  md: 12,
  mdMid: 14,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;
