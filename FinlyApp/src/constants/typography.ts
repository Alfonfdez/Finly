import { TEXT_SIZES, type TextSize } from './types';

/** Line heights shared by text styles (dp/pt). */
export const LINE_HEIGHTS = {
  compact: 18,
  body: 20,
  title: 24,
} as const;

/** Defaults for fitting a long label into a narrow slot. */
export const FIT_FONT_SIZE_DEFAULTS = {
  factor: 0.6,
  safety: 0.95,
  minSize: 10,
} as const;

/** Letter-spacing steps for uppercase section labels. */
export const LETTER_SPACING = {
  section: 1,
} as const;

/** Font-size multipliers for each configured text size. */
export const TEXT_SIZE_SCALE: Record<TextSize, number> = {
  [TEXT_SIZES.small]: 0.85,
  [TEXT_SIZES.medium]: 1.0,
  [TEXT_SIZES.large]: 1.15,
};

/** Effective scale (app text x OS font scale) above which controls stack full-width. */
export const STACKED_LAYOUT_FONT_SCALE = 1.5;
