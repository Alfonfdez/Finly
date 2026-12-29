import { FIRST_DAYS, PERIODS, type FirstDay, type Period } from '../constants/types';
import { DAYS_PER_WEEK } from '../constants/calendar';

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

export function toDateOnly(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function fromDateOnly(value: string): Date {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, (month ?? 1) - 1, day ?? 1);
}

export function todayDateOnly(now: Date = new Date()): string {
  return toDateOnly(now);
}

export function startOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function endOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(23, 59, 59, 999);
  return d;
}

export function weekStart(date: Date, firstDay: FirstDay = FIRST_DAYS.monday): Date {
  const d = new Date(date);
  const day = d.getDay();
  const diff = (day < firstDay ? DAYS_PER_WEEK : 0) + day - firstDay;
  d.setDate(d.getDate() - diff);
  return startOfDay(d);
}

export function weekEnd(date: Date, firstDay: FirstDay = FIRST_DAYS.monday): Date {
  const start = weekStart(date, firstDay);
  const end = new Date(start);
  end.setDate(end.getDate() + DAYS_PER_WEEK - 1);
  return endOfDay(end);
}

export function dayOffset(dayDate: Date, firstDay: FirstDay): number {
  const weekDay = dayDate.getDay();
  if (firstDay === FIRST_DAYS.monday) {
    return weekDay === 0 ? DAYS_PER_WEEK - 1 : weekDay - 1;
  }
  return weekDay;
}

function getPeriodRange(period: Period, date: Date, firstDay: FirstDay = FIRST_DAYS.monday): { start: Date; end: Date } {
  switch (period) {
    case PERIODS.day: {
      const start = new Date(date.getFullYear(), date.getMonth(), date.getDate());
      const end = endOfDay(start);
      return { start, end };
    }
    case PERIODS.week: {
      const start = weekStart(date, firstDay);
      const end = weekEnd(date, firstDay);
      return { start, end };
    }
    case PERIODS.month: {
      const start = new Date(date.getFullYear(), date.getMonth(), 1);
      const end = endOfDay(new Date(date.getFullYear(), date.getMonth() + 1, 0));
      return { start, end };
    }
    case PERIODS.year: {
      const start = new Date(date.getFullYear(), 0, 1);
      const end = endOfDay(new Date(date.getFullYear(), 11, 31));
      return { start, end };
    }
    default: {
      const start = new Date(date.getFullYear(), date.getMonth(), 1);
      const end = endOfDay(new Date(date));
      return { start, end };
    }
  }
}

export function resolvePeriodRange(
  period: Period,
  date: Date,
  custom: { start: Date; end: Date },
  firstDay: FirstDay = FIRST_DAYS.monday,
): { start: Date; end: Date } {
  return period === PERIODS.custom ? custom : getPeriodRange(period, date, firstDay);
}

export function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

export function clampDay(year: number, monthIndex: number, day: number): number {
  const max = getDaysInMonth(year, monthIndex + 1);
  return Math.min(Math.max(day, 1), max);
}

export function isSameDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear()
    && a.getMonth() === b.getMonth()
    && a.getDate() === b.getDate();
}

export function daysBetween(from: Date, to: Date): number {
  // UTC day numbers keep the arithmetic DST-proof.
  const fromUtc = Date.UTC(from.getFullYear(), from.getMonth(), from.getDate());
  const toUtc = Date.UTC(to.getFullYear(), to.getMonth(), to.getDate());
  return Math.round((toUtc - fromUtc) / 86400000);
}

/** Whether a day is selectable within an inclusive [minDate, maxDate] window. Null/undefined bounds are open. */
export function isDateWithinBounds(date: Date, minDate?: Date | null, maxDate?: Date | null): boolean {
  const day = startOfDay(date).getTime();
  if (minDate && day < startOfDay(minDate).getTime()) return false;
  if (maxDate && day > endOfDay(maxDate).getTime()) return false;
  return true;
}

/** The first day strictly after `startDay` (used as the recurring end-date minimum). */
export function dayAfter(startDay: Date): Date {
  const d = startOfDay(startDay);
  d.setDate(d.getDate() + 1);
  return d;
}

/** True when `endDate` is strictly after `startDay` (day granularity). */
export function isEndAfterStart(startDay: Date, endDate: Date): boolean {
  return startOfDay(endDate).getTime() > startOfDay(startDay).getTime();
}
