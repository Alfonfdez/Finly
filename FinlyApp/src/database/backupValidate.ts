import { configSchema } from './schemas';
import type { Account, RecurringRule } from './types';
import { CONFIG_NULL_SENTINEL, parseBooleanConfigValue } from './configDefaults';
import { CONFIG_CODECS, CONFIG_METADATA, DB_KEY_MAP } from './configMetadata';
import { parsePhotoFieldStrict } from '../utils/photoData';
import { isDataPhotoUri, isImportablePhotoUri, isPhotoFileName } from '../utils/photoUri';
import {
  FIRST_DAYS,
  MAX_BACKUP_ROWS,
  MAX_CONFIG_VALUE_LENGTH,
  MAX_PHOTOS,
  MAX_PHOTO_URI_LENGTH,
  REPEAT_MAX_INTERVAL,
  RULE_ACTIVE,
  RULE_INACTIVE,
  TRANSACTION_TYPES,
  USER_ID,
  isTotalAccount,
} from '../constants/types';
import {
  BACKUP_ERRORS,
  BACKUP_VALIDATION_REASONS,
  TOTAL_ACCOUNT_COUNT,
} from '../constants/backup';
import { MAX_CATCH_UP_OCCURRENCES, buildRecurrenceSchedule, isLastDayAnchor, listDueOccurrences, nextDueOnOrAfter } from '../utils/recurrence';
import { fromDateOnly, todayDateOnly } from '../utils/dateMath';
import { BACKUP_VALIDATION_CODES, BackupValidationError } from '../utils/backupValidation';
import {
  type BackupSnapshot,
  type ConfigRow,
  isValidDateOnly,
  isValidTransactionDate,
} from './backupFormat';

function assertUnique<T>(values: T[], reason: string): void {
  const seen = new Set<T>();
  for (const value of values) {
    if (seen.has(value)) throw new BackupValidationError(BACKUP_VALIDATION_CODES.invalidFormat, reason);
    seen.add(value);
  }
}

function assertImportableConfig(rows: ConfigRow[]): void {
  const invalid = (reason: string) => new BackupValidationError(BACKUP_VALIDATION_CODES.invalidFormat, reason);
  const seen = new Set<string>();
  for (const row of rows) {
    if (seen.has(row.key)) throw invalid(BACKUP_VALIDATION_REASONS.duplicateConfigKey);
    seen.add(row.key);
    if (row.value.length > MAX_CONFIG_VALUE_LENGTH) throw invalid(BACKUP_VALIDATION_REASONS.configValueTooLarge);

    const key = DB_KEY_MAP[row.key];
    if (!key) throw invalid(BACKUP_VALIDATION_REASONS.unknownConfigKey);
    const meta = CONFIG_METADATA[key];
    switch (meta.codec) {
      case CONFIG_CODECS.firstDay:
        if (row.value !== String(FIRST_DAYS.sunday) && row.value !== String(FIRST_DAYS.monday)) {
          throw invalid(BACKUP_VALIDATION_REASONS.invalidFirstDayConfig);
        }
        break;
      case CONFIG_CODECS.boolean:
        if (parseBooleanConfigValue(row.value) === null) throw invalid(BACKUP_VALIDATION_REASONS.invalidBooleanConfig);
        break;
      case CONFIG_CODECS.intOrNull: {
        if (row.value === CONFIG_NULL_SENTINEL) break;
        const value = Number(row.value);
        if (!/^\d+$/.test(row.value) || !Number.isSafeInteger(value) || value <= 0) {
          throw invalid(BACKUP_VALIDATION_REASONS.invalidAccountIdConfig);
        }
        break;
      }
      case CONFIG_CODECS.array: {
        let parsed: unknown;
        try {
          parsed = JSON.parse(row.value);
        } catch {
          throw invalid(BACKUP_VALIDATION_REASONS.invalidArrayConfig);
        }
        if (!configSchema.shape[key].safeParse(parsed).success) throw invalid(BACKUP_VALIDATION_REASONS.invalidArrayConfig);
        break;
      }
      default:
        if (!configSchema.shape[key].safeParse(row.value).success) throw invalid(BACKUP_VALIDATION_REASONS.invalidConfigValue);
    }
  }
}

function assertImportableRecurringRules(rules: RecurringRule[], accountById: Map<number, Account>): void {
  const invalid = (reason: string) => new BackupValidationError(BACKUP_VALIDATION_CODES.invalidFormat, reason);
  const today = todayDateOnly();
  for (const rule of rules) {
    if (!Number.isInteger(rule.interval) || rule.interval < 1 || rule.interval > REPEAT_MAX_INTERVAL) {
      throw invalid(BACKUP_VALIDATION_REASONS.recurringIntervalOutOfRange);
    }
    const account = accountById.get(rule.account_id);
    if (!account) throw invalid(BACKUP_VALIDATION_REASONS.recurringAccountMissing);
    if (isTotalAccount(account)) throw invalid(BACKUP_VALIDATION_REASONS.recurringUsesTotalAccount);
    if (rule.weekday != null && (!Number.isInteger(rule.weekday) || rule.weekday < 0 || rule.weekday > 6)) {
      throw invalid(BACKUP_VALIDATION_REASONS.recurringWeekdayOutOfRange);
    }
    if (rule.day_of_month != null && (!Number.isInteger(rule.day_of_month) || rule.day_of_month < 1 || rule.day_of_month > 31)) {
      throw invalid(BACKUP_VALIDATION_REASONS.recurringDayOutOfRange);
    }
    if (rule.month != null && (!Number.isInteger(rule.month) || rule.month < 1 || rule.month > 12)) {
      throw invalid(BACKUP_VALIDATION_REASONS.recurringMonthOutOfRange);
    }
    if (rule.active !== RULE_INACTIVE && rule.active !== RULE_ACTIVE) {
      throw invalid(BACKUP_VALIDATION_REASONS.recurringActiveInvalid);
    }
    const dates = [rule.start_date, rule.next_due, rule.end_date, rule.skipped_from];
    if (dates.some(date => date != null && !isValidDateOnly(date))) {
      throw invalid(BACKUP_VALIDATION_REASONS.recurringInvalidDate);
    }
    if (rule.next_due < rule.start_date) throw invalid(BACKUP_VALIDATION_REASONS.recurringNextBeforeStart);
    if (rule.end_date != null && rule.start_date > rule.end_date) {
      throw invalid(BACKUP_VALIDATION_REASONS.recurringEndBeforeStart);
    }

    const schedule = buildRecurrenceSchedule(
      fromDateOnly(rule.start_date),
      rule.frequency,
      rule.interval,
      rule.end_date,
      isLastDayAnchor(rule.day_of_month),
    );
    const cursorOnSchedule = nextDueOnOrAfter(schedule, rule.next_due) === rule.next_due;
    const endedCursor = rule.end_date != null && rule.next_due > rule.end_date;
    if (!cursorOnSchedule && !endedCursor) throw invalid(BACKUP_VALIDATION_REASONS.recurringNextOffSchedule);
    if (rule.skipped_from != null && nextDueOnOrAfter(schedule, rule.skipped_from) !== rule.skipped_from) {
      throw invalid(BACKUP_VALIDATION_REASONS.recurringSkippedOffSchedule);
    }
    if (rule.active === RULE_ACTIVE && rule.next_due <= today) {
      const { truncated } = listDueOccurrences(
        rule,
        rule.next_due,
        today,
        MAX_CATCH_UP_OCCURRENCES,
      );
      if (truncated) throw invalid(BACKUP_VALIDATION_REASONS.recurringTooManyDue);
    }
  }
}

/**
 * Whether a parsed snapshot can replace the app's data without leaving it
 * unusable. A genuine export always satisfies this: the app requires one user
 * (accounts and categories reference it), at least one account, and one category
 * of each type (the UI never allows deleting the last one of a type).
 *
 * Call it before {@link applyBackup}: a rejected file then leaves the current
 * data untouched.
 */
export function assertImportableBackup(snapshot: BackupSnapshot): void {
  const {
    users, accounts, categories, transactions, tags, transaction_tags: transactionTags,
    recurring_rules: recurringRules, recurring_rule_tags: recurringRuleTags,
  } = snapshot.data;
  const invalid = (reason: string) => new BackupValidationError(BACKUP_VALIDATION_CODES.invalidFormat, reason);
  const totalRows = Object.values(snapshot.data).reduce(
    (sum, value) => sum + (Array.isArray(value) ? value.length : 0),
    0,
  );
  if (totalRows > MAX_BACKUP_ROWS) throw invalid(BACKUP_VALIDATION_REASONS.backupTooManyRows);

  for (const [name, uri] of Object.entries(snapshot.data.photos ?? {})) {
    if (!isPhotoFileName(name) || !isDataPhotoUri(uri) || uri.length > MAX_PHOTO_URI_LENGTH) {
      throw invalid(BACKUP_VALIDATION_REASONS.backupPhotosInvalid);
    }
  }

  const hasAppUser = users.length === 1 && users[0].id === USER_ID;
  const userScopedRows = [...accounts, ...categories, ...tags, ...recurringRules];
  const hasWrongUser = userScopedRows.some(row => row.user_id !== USER_ID);
  const hasExpense = categories.some(category => category.type === TRANSACTION_TYPES.expense);
  const hasIncome = categories.some(category => category.type === TRANSACTION_TYPES.income);
  const hasRealAccount = accounts.some(account => !isTotalAccount(account));
  const totalAccounts = accounts.filter(isTotalAccount).length;
  // Every repository query is scoped to USER_ID: a snapshot without that user would
  // import "successfully" and then show an empty app (and self-heal cannot add it).
  if (
    !hasAppUser
    || hasWrongUser
    || !hasRealAccount
    || !hasExpense
    || !hasIncome
    || totalAccounts !== TOTAL_ACCOUNT_COUNT
  ) {
    throw new BackupValidationError(BACKUP_VALIDATION_CODES.incomplete, BACKUP_ERRORS.incomplete);
  }

  assertUnique(users.map(user => user.id), 'Duplicate user id');
  assertUnique(accounts.map(account => account.id), 'Duplicate account id');
  assertUnique(categories.map(category => category.id), 'Duplicate category id');
  assertUnique(transactions.map(transaction => transaction.id), 'Duplicate transaction id');
  assertUnique(tags.map(tag => tag.id), 'Duplicate tag id');
  assertUnique(recurringRules.map(rule => rule.id), 'Duplicate recurring rule id');
  assertUnique(transactionTags.map(link => `${link.transaction_id}:${link.tag_id}`), 'Duplicate transaction tag link');
  assertUnique(recurringRuleTags.map(link => `${link.rule_id}:${link.tag_id}`), 'Duplicate recurring rule tag link');
  assertImportableConfig(snapshot.data.config);

  const accountById = new Map(accounts.map(account => [account.id, account]));
  const categoryById = new Map(categories.map(category => [category.id, category]));
  const tagById = new Map(tags.map(tag => [tag.id, tag]));
  const transactionById = new Map(transactions.map(transaction => [transaction.id, transaction]));
  const ruleById = new Map(recurringRules.map(rule => [rule.id, rule]));

  for (const transaction of transactions) {
    if (!isValidTransactionDate(transaction.date)) throw invalid(BACKUP_VALIDATION_REASONS.transactionInvalidDate);
    const photos = parsePhotoFieldStrict(transaction.photo);
    if (
      photos === null
      || photos.length > MAX_PHOTOS
      || photos.some(photo => photo.length > MAX_PHOTO_URI_LENGTH || !isImportablePhotoUri(photo))
    ) {
      throw invalid(BACKUP_VALIDATION_REASONS.transactionInvalidPhoto);
    }
    const account = accountById.get(transaction.account_id);
    if (!account) throw invalid(BACKUP_VALIDATION_REASONS.transactionAccountMissing);
    if (isTotalAccount(account)) throw invalid(BACKUP_VALIDATION_REASONS.transactionUsesTotalAccount);
    const category = categoryById.get(transaction.category_id);
    if (!category || category.type !== transaction.type) throw invalid(BACKUP_VALIDATION_REASONS.transactionCategoryTypeMismatch);
    if (transaction.recurring_rule_id != null) {
      if (!ruleById.has(transaction.recurring_rule_id)) throw invalid(BACKUP_VALIDATION_REASONS.transactionRecurringRuleMissing);
      if (transaction.recurrence_date == null || !isValidDateOnly(transaction.recurrence_date)) {
        throw invalid(BACKUP_VALIDATION_REASONS.generatedTransactionInvalidRecurrenceDate);
      }
    } else if (transaction.recurrence_date != null && !isValidDateOnly(transaction.recurrence_date)) {
      throw invalid(BACKUP_VALIDATION_REASONS.transactionInvalidRecurrenceDate);
    }
  }

  for (const rule of recurringRules) {
    const category = categoryById.get(rule.category_id);
    if (!category || category.type !== rule.type) throw invalid(BACKUP_VALIDATION_REASONS.recurringCategoryTypeMismatch);
  }
  assertImportableRecurringRules(recurringRules, accountById);

  for (const link of transactionTags) {
    if (!transactionById.has(link.transaction_id) || !tagById.has(link.tag_id)) {
      throw invalid(BACKUP_VALIDATION_REASONS.transactionTagLinkMissing);
    }
  }
  for (const link of recurringRuleTags) {
    if (!ruleById.has(link.rule_id) || !tagById.has(link.tag_id)) {
      throw invalid(BACKUP_VALIDATION_REASONS.recurringTagLinkMissing);
    }
  }
}
