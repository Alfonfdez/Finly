import { roundTo2 } from './calculator';
import { DECIMAL_SEPARATORS, type DecimalSeparator } from '../constants/types';
import { DEFAULT_CURRENCY, getCurrencySymbol } from '../constants/currencies';

export const HIDDEN_BALANCE = '•••••';

export const AMOUNT_SIGNS = {
  positive: '+',
  negative: '-',
} as const;

export interface AmountFormatConfig {
  currency: string;
  decimalSeparator: DecimalSeparator;
}

function normalizeAmount(amount: number): number {
  const abs = roundTo2(Math.abs(amount));
  return amount < 0 ? -abs : abs;
}

export function formatCurrency(amount: number, currency = DEFAULT_CURRENCY, separator: DecimalSeparator = DECIMAL_SEPARATORS.comma): string {
  const normalized = normalizeAmount(amount);
  const sign = normalized < 0 ? AMOUNT_SIGNS.negative : '';
  const abs = Math.abs(normalized);
  const integer = Math.floor(abs);
  const dec = Math.round((abs - integer) * 100);

  const thousandsSep = separator === ',' ? '.' : ',';
  const decSep = separator;

  const integerStr = integer.toString();
  const integerFmt = integerStr.replace(/\B(?=(\d{3})+(?!\d))/g, thousandsSep);
  const decStr = String(dec).padStart(2, '0');

  return `${sign}${integerFmt}${decSep}${decStr} ${getCurrencySymbol(currency)}`;
}

export function formatAmount(amount: number, config: AmountFormatConfig): string {
  return formatCurrency(amount, config.currency, config.decimalSeparator);
}

export function formatSignedCurrency(amount: number, currency = DEFAULT_CURRENCY, separator: DecimalSeparator = DECIMAL_SEPARATORS.comma): string {
  const sign = normalizeAmount(amount) >= 0 ? AMOUNT_SIGNS.positive : '';
  return `${sign}${formatCurrency(amount, currency, separator)}`;
}

/** Percentage text using the configured decimal separator. */
export function formatPercentage(value: number, separator: DecimalSeparator = DECIMAL_SEPARATORS.comma): string {
  const text = value.toFixed(1);
  return separator === DECIMAL_SEPARATORS.dot ? text : text.replace('.', DECIMAL_SEPARATORS.comma);
}
