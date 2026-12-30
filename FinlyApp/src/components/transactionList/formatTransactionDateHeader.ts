import { getMonthName } from '../../utils/dateFormat';
import { parseDbDate } from '../../utils/dbDates';

export function formatTransactionDateHeader(dateStr: string): string {
  const d = parseDbDate(dateStr);
  const day = d.getDate();
  const month = getMonthName(d.getMonth() + 1);
  const year = d.getFullYear();
  const currentYear = new Date().getFullYear();
  if (year === currentYear) {
    return `${day} ${month}`;
  }
  return `${day} ${month} ${year}`;
}
