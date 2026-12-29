import { TEXT_SIZES, type TextSize } from '../constants/types';

interface FitFontSizeOptions {
  factor?: number;
  safety?: number;
  minSize?: number;
}

const FACTORS: Record<TextSize, number> = {
  [TEXT_SIZES.small]: 0.85,
  [TEXT_SIZES.medium]: 1.0,
  [TEXT_SIZES.large]: 1.15,
};

export function fitFontSize(
  text: string,
  baseSize: number,
  maxWidth: number,
  { factor = 0.6, safety = 0.95, minSize = 10 }: FitFontSizeOptions = {},
): number {
  const available = maxWidth * safety;
  const estimated = text.length * baseSize * factor;
  if (estimated <= available) return baseSize;
  return Math.max(minSize, Math.floor(available / (text.length * factor)));
}

export function scaleFontSize(size: number, textSize: TextSize): number {
  return Math.round(size * FACTORS[textSize]);
}
