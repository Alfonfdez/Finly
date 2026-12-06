import { useEffect, useRef, useState } from 'react';

/**
 * Delay a value change until it has stopped changing for `delay` milliseconds.
 *
 * The initial value is applied immediately (an initial search term must not be
 * delayed). Values matched by `isImmediate` also apply synchronously — used to
 * clear a search without waiting for the timer. A non-positive delay disables
 * the debounce, which keeps the hook easy to test.
 */
export function useDebouncedValue<T>(
  value: T,
  delay: number,
  isImmediate?: (value: T) => boolean,
): T {
  const [debounced, setDebounced] = useState(value);
  const immediateRef = useRef(isImmediate);
  immediateRef.current = isImmediate;

  useEffect(() => {
    if (delay <= 0 || immediateRef.current?.(value)) {
      setDebounced(value);
      return;
    }
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}
