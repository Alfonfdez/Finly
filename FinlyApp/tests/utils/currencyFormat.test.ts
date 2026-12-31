import { describe, it, expect } from 'vitest';
import { HIDDEN_BALANCE, formatCurrency, formatSignedCurrency, formatAmount, formatPercentage } from '../../src/utils/currencyFormat';
import { DECIMAL_SEPARATORS } from '../../src/constants/types';

describe('formatCurrency', () => {
  it('formats with comma decimal separator and dot thousands (default)', () => {
    expect(formatCurrency(1000)).toBe('1.000,00 €');
    expect(formatCurrency(0)).toBe('0,00 €');
  });

  it('formats with dot decimal separator and comma thousands', () => {
    expect(formatCurrency(1234.5, '$', DECIMAL_SEPARATORS.dot)).toBe('1,234.50 $');
  });

  it('handles negatives with a minus sign', () => {
    expect(formatCurrency(-50)).toBe('-50,00 €');
  });

  it('rounds to 2 decimals avoiding floating point artifacts', () => {
    expect(formatCurrency(999.999)).toBe('1.000,00 €');
    expect(formatCurrency(1234567.891)).toBe('1.234.567,89 €');
  });

  it('normalizes tiny negative values that round to zero', () => {
    expect(formatCurrency(-5.551115123125783e-17)).toBe('0,00 €');
    expect(formatCurrency(-0.1 - 0.2 + 0.3)).toBe('0,00 €');
    expect(formatCurrency(-0)).toBe('0,00 €');
  });
});

describe('formatSignedCurrency', () => {
  it('prepends + for non-negative amounts', () => {
    expect(formatSignedCurrency(100)).toBe('+100,00 €');
    expect(formatSignedCurrency(0)).toBe('+0,00 €');
  });

  it('keeps the minus sign for negative amounts', () => {
    expect(formatSignedCurrency(-5)).toBe('-5,00 €');
  });

  it('normalizes tiny negative values that round to zero', () => {
    expect(formatSignedCurrency(-5.551115123125783e-17)).toBe('+0,00 €');
    expect(formatSignedCurrency(-0.1 - 0.2 + 0.3)).toBe('+0,00 €');
  });
});

describe('formatAmount', () => {
  it('formats using the currency and separator from the config', () => {
    const config = { currency: '$', decimalSeparator: DECIMAL_SEPARATORS.dot };
    expect(formatAmount(1234.5, config)).toBe('1,234.50 $');
  });

  it('uses the config decimal separator for grouping and decimals', () => {
    const config = { currency: '€', decimalSeparator: DECIMAL_SEPARATORS.comma };
    expect(formatAmount(1234567.891, config)).toBe('1.234.567,89 €');
  });

  it('keeps the minus sign for negative amounts', () => {
    const config = { currency: '€', decimalSeparator: DECIMAL_SEPARATORS.comma };
    expect(formatAmount(-50, config)).toBe('-50,00 €');
  });
});

describe('formatPercentage', () => {
  it('uses the configured decimal separator', () => {
    expect(formatPercentage(12.5, DECIMAL_SEPARATORS.comma)).toBe('12,5');
    expect(formatPercentage(12.5, DECIMAL_SEPARATORS.dot)).toBe('12.5');
  });
});

describe('hidden balance', () => {
  it('exposes the hidden balance marker', () => {
    expect(HIDDEN_BALANCE).toBe('•••••');
  });
});
