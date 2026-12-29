import { BACKUP_FILE_EXTENSION, BACKUP_FILE_PREFIX } from '../constants/backup';
import { datePart, formatDateForDB } from './dbDates';

export function backupFileName(now: Date = new Date()): string {
  // Local date: `toISOString()` is UTC and would name an early-morning export with
  // the previous day (and a late-night one with the next day west of UTC).
  const stamp = datePart(formatDateForDB(now));
  return `${BACKUP_FILE_PREFIX}${stamp}${BACKUP_FILE_EXTENSION}`;
}
