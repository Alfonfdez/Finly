import { BYTES_PER_GB, BYTES_PER_KB, BYTES_PER_MB } from '../constants/limits';
import { DECIMAL_SEPARATORS, type DecimalSeparator } from '../constants/types';

const WHOLE_MB_THRESHOLD = 100;

/** Formats a byte count as B, KB, MB or GB for the photo library. */
export function formatBytes(
  bytes: number,
  decimalSeparator: DecimalSeparator = DECIMAL_SEPARATORS.comma,
): string {
  const value = Math.max(0, Math.round(Number.isFinite(bytes) ? bytes : 0));
  if (value < BYTES_PER_KB) return `${value} B`;
  if (value < BYTES_PER_MB) return `${Math.round(value / BYTES_PER_KB)} KB`;
  if (value < BYTES_PER_GB) {
    const mb = value / BYTES_PER_MB;
    const text = mb >= WHOLE_MB_THRESHOLD ? mb.toFixed(0) : mb.toFixed(1);
    return `${text.replace('.', decimalSeparator)} MB`;
  }
  return `${(value / BYTES_PER_GB).toFixed(1).replace('.', decimalSeparator)} GB`;
}
