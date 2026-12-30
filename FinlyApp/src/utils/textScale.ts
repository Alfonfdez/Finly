import type { TextSize } from '../constants/types';
import { FIT_FONT_SIZE_DEFAULTS, STACKED_LAYOUT_FONT_SCALE, TEXT_SIZE_SCALE } from '../constants/typography';

interface FitFontSizeOptions {
  factor?: number;
  safety?: number;
  minSize?: number;
}

export function fitFontSize(
  text: string,
  baseSize: number,
  maxWidth: number,
  { factor = FIT_FONT_SIZE_DEFAULTS.factor, safety = FIT_FONT_SIZE_DEFAULTS.safety, minSize = FIT_FONT_SIZE_DEFAULTS.minSize }: FitFontSizeOptions = {},
): number {
  const available = maxWidth * safety;
  const estimated = text.length * baseSize * factor;
  if (estimated <= available) return baseSize;
  return Math.max(minSize, Math.floor(available / (text.length * factor)));
}

export function scaleFontSize(size: number, textSize: TextSize): number {
  return Math.round(size * TEXT_SIZE_SCALE[textSize]);
}

function normalizedFontScale(fontScale: number): number {
  return Number.isFinite(fontScale) && fontScale > 0 ? fontScale : 1;
}

/** Effective text scale: app text-size multiplier times the OS font scale. */
export function effectiveTextScale(textSize: TextSize, fontScale: number): number {
  return TEXT_SIZE_SCALE[textSize] * normalizedFontScale(fontScale);
}

/** Whether an already-computed effective text scale should stack controls full-width. */
export function isStackedTextScale(scale: number): boolean {
  return scale > STACKED_LAYOUT_FONT_SCALE;
}

/** Whether controls should stack full-width above the large effective-scale threshold. */
export function usesStackedLayout(textSize: TextSize, fontScale: number): boolean {
  return isStackedTextScale(effectiveTextScale(textSize, fontScale));
}
