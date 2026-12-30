import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { isSameDay } from '../utils/dateMath';
import { MIDNIGHT_REFRESH_BUFFER_MS } from '../constants/types';

function msUntilNextMidnight(now: Date): number {
  const next = new Date(now);
  next.setHours(24, 0, 0, 0);
  return Math.max(1, next.getTime() - now.getTime());
}

/**
 * Shared "today" source for date pickers. It refreshes at midnight and when the
 * app/tab becomes active again, so an open picker does not keep yesterday's
 * disabled future/current state.
 */
export function useToday(): Date {
  const [today, setToday] = useState(() => new Date());

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;

    const refresh = () => {
      const now = new Date();
      setToday(prev => (isSameDay(prev, now) ? prev : now));
    };

    const schedule = () => {
      timer = setTimeout(() => {
        refresh();
        schedule();
      }, msUntilNextMidnight(new Date()) + MIDNIGHT_REFRESH_BUFFER_MS);
    };

    schedule();
    const sub = AppState.addEventListener('change', state => {
      if (state === 'active') refresh();
    });

    return () => {
      if (timer != null) clearTimeout(timer);
      sub.remove();
    };
  }, []);

  return today;
}
