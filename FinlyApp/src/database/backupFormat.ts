import { z } from 'zod';

import {
  accountSchema,
  categorySchema,
  recurringRuleSchema,
  recurringRuleTagSchema,
  tagSchema,
  transactionSchema,
  transactionTagSchema,
  userSchema,
} from './schemas';
import { dateOnlyToTimestamp } from '../utils/dbDates';
import { MAX_BACKUP_BYTES } from '../constants/types';
import {
  BACKUP_APP_NAME,
  BACKUP_ERRORS,
  BACKUP_FORMAT_VERSION,
  BACKUP_KIND,
} from '../constants/backup';
import { BACKUP_VALIDATION_CODES, BackupValidationError } from '../utils/backupValidation';

export interface ConfigRow {
  key: string;
  value: string;
}

const configRowSchema = z.object({
  key: z.string(),
  value: z.string(),
});

const snapshotSchema = z.object({
  app: z.literal(BACKUP_APP_NAME),
  kind: z.literal(BACKUP_KIND),
  formatVersion: z.literal(BACKUP_FORMAT_VERSION),
  exportedAt: z.string(),
  schema: z.number().int(),
  data: z.object({
    users: z.array(userSchema),
    accounts: z.array(accountSchema),
    categories: z.array(categorySchema),
    transactions: z.array(transactionSchema),
    tags: z.array(tagSchema),
    transaction_tags: z.array(transactionTagSchema),
    // Added in schema 4; optional + default keeps pre-028 backups importable.
    recurring_rules: z.array(recurringRuleSchema).optional().default([]),
    recurring_rule_tags: z.array(recurringRuleTagSchema).optional().default([]),
    config: z.array(configRowSchema),
  }),
});

export type BackupSnapshot = z.infer<typeof snapshotSchema>;

export function parseBackup(json: string): BackupSnapshot {
  if (json.length > MAX_BACKUP_BYTES) {
    throw new BackupValidationError(BACKUP_VALIDATION_CODES.invalidFormat, BACKUP_ERRORS.fileTooLarge);
  }
  let raw: unknown;
  try {
    raw = JSON.parse(json);
  } catch {
    throw new BackupValidationError(BACKUP_VALIDATION_CODES.invalidJson, BACKUP_ERRORS.invalidJson);
  }
  const result = snapshotSchema.safeParse(raw);
  if (!result.success) {
    throw new BackupValidationError(BACKUP_VALIDATION_CODES.invalidFormat, BACKUP_ERRORS.formatMismatch);
  }
  return normalizeSnapshotDates(result.data);
}

export function serializeBackup(snapshot: BackupSnapshot): string {
  return JSON.stringify(snapshot, null, 2);
}

export function isValidDateOnly(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
}

const TRANSACTION_DATE_RE = /^(\d{4}-\d{2}-\d{2})(?: (\d{2}):(\d{2}):(\d{2}))?$/;

export function isValidTransactionDate(value: string): boolean {
  const match = TRANSACTION_DATE_RE.exec(value);
  if (!match || !isValidDateOnly(match[1])) return false;
  if (match[2] == null) return true;
  const hours = Number(match[2]);
  const minutes = Number(match[3]);
  const seconds = Number(match[4]);
  return hours <= 23 && minutes <= 59 && seconds <= 59;
}

/** Legacy backups may store the date without a time; the app compares full timestamps. */
export function normalizeTransactionDate(value: string): string {
  return dateOnlyToTimestamp(value);
}

function normalizeSnapshotDates(snapshot: BackupSnapshot): BackupSnapshot {
  return {
    ...snapshot,
    data: {
      ...snapshot.data,
      transactions: snapshot.data.transactions.map(transaction => ({
        ...transaction,
        date: normalizeTransactionDate(transaction.date),
      })),
    },
  };
}
