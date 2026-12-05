import { useCallback } from 'react';
import { useConfig } from '../context/ConfigContext';
import { scaleFontSize } from '../utils/formatters';

export function useFontSize() {
  const { config } = useConfig();
  // Stable identity between renders: `fs` is used in dependency lists across the app.
  return useCallback((size: number) => scaleFontSize(size, config.textSize), [config.textSize]);
}
