import { describe, it, expect } from 'vitest';
import {
  effectiveTextScale,
  fitFontSize,
  isStackedTextScale,
  scaleFontSize,
  usesStackedLayout,
} from '../../src/utils/textScale';
import { TEXT_SIZES } from '../../src/constants/types';

describe('fitFontSize', () => {
  it('keeps the base size when the text fits', () => {
    expect(fitFontSize('1.234,56 €', 18, 119)).toBe(18);
    expect(fitFontSize('0,00 €', 18, 119)).toBe(18);
  });

  it('shrinks long texts proportionally to fit the width', () => {
    // "1.234.567,89 €" is 14 chars; at 18px it overflows a 119px box
    const size = fitFontSize('1.234.567,89 €', 18, 119);
    expect(size).toBeLessThan(18);
    expect(size * 14 * 0.6).toBeLessThanOrEqual(119 * 0.95);
  });

  it('shrinks more for longer texts', () => {
    const millions = fitFontSize('1.234.567,89 €', 18, 119);
    const billions = fitFontSize('1.234.567.890,12 €', 18, 119);
    expect(billions).toBeLessThan(millions);
  });

  it('never goes below the minimum size', () => {
    expect(fitFontSize('1.234.567.890.123,45 €', 18, 119)).toBe(10);
    expect(fitFontSize('1.234.567.890.123,45 €', 18, 119, { minSize: 8 })).toBe(8);
  });

  it('respects a custom factor and safety margin', () => {
    expect(fitFontSize('abcdefgh', 18, 108, { factor: 0.9, safety: 1 })).toBeLessThan(18);
  });
});

describe('font scaling', () => {
  it('applies the configured text size factor', () => {
    expect(scaleFontSize(16, TEXT_SIZES.small)).toBe(14);
    expect(scaleFontSize(16, TEXT_SIZES.medium)).toBe(16);
    expect(scaleFontSize(16, TEXT_SIZES.large)).toBe(18);
  });

  it('computes the effective scale from app text size and OS font scale', () => {
    expect(effectiveTextScale(TEXT_SIZES.medium, 1)).toBe(1);
    expect(effectiveTextScale(TEXT_SIZES.large, 1.4)).toBeCloseTo(1.61);
    expect(effectiveTextScale(TEXT_SIZES.small, 1)).toBeCloseTo(0.85);
    // Invalid OS scales fall back to 1 instead of zeroing or blowing up.
    expect(effectiveTextScale(TEXT_SIZES.large, 0)).toBeCloseTo(1.15);
    expect(effectiveTextScale(TEXT_SIZES.large, Number.NaN)).toBeCloseTo(1.15);
  });

  it('stacks controls only above an effective scale of 1.5', () => {
    expect(isStackedTextScale(1.5)).toBe(false);
    expect(isStackedTextScale(1.51)).toBe(true);
    expect(usesStackedLayout(TEXT_SIZES.large, 1.3)).toBe(false);
    expect(usesStackedLayout(TEXT_SIZES.large, 1.4)).toBe(true);
    expect(usesStackedLayout(TEXT_SIZES.medium, 2)).toBe(true);
  });
});
