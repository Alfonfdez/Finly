import { useCallback } from 'react';
import { useConfig } from '../context/ConfigContext';
import { formatBytes } from '../utils/formatBytes';

/** Byte formatter bound to the configured decimal separator. */
export function useFormatBytes(): (bytes: number) => string {
  const { config } = useConfig();
  const separator = config.decimalSeparator;
  return useCallback((bytes: number) => formatBytes(bytes, separator), [separator]);
}
