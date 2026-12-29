import type { DatabaseHandle } from './types';
import type { BackupSnapshot } from './backupFormat';
import { assertImportableBackup } from './backupValidate';
import { sanitizeDefaultAccountConfig } from './configDefaults';
import { wipeUserData } from './wipe';
import { dateOnlyToTimestamp } from '../utils/dbDates';

export async function applyBackup(db: DatabaseHandle, snapshot: BackupSnapshot): Promise<void> {
  // Defence in depth: callers normally validate before this point, but a direct call
  // must never wipe the current data with an unusable snapshot.
  assertImportableBackup(snapshot);
  await db.withTransactionAsync(async () => {
    await wipeUserData(db, { keepConfig: false, keepUsers: false });

    for (const user of snapshot.data.users) {
      await db.runAsync(
        'INSERT INTO users (id, name, email, avatar, currency, created_at) VALUES (?, ?, ?, ?, ?, ?)',
        user.id,
        user.name,
        user.email,
        user.avatar,
        user.currency,
        user.created_at,
      );
    }

    for (const account of snapshot.data.accounts) {
      await db.runAsync(
        'INSERT INTO accounts (id, user_id, name, initial_balance, icon, color, description, is_total, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
        account.id,
        account.user_id,
        account.name,
        account.initial_balance,
        account.icon,
        account.color,
        account.description ?? '',
        account.is_total ?? 0,
        account.created_at,
      );
    }

    for (const category of snapshot.data.categories) {
      await db.runAsync(
        'INSERT INTO categories (id, user_id, name, icon, color, type, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
        category.id,
        category.user_id,
        category.name,
        category.icon,
        category.color,
        category.type,
        category.created_at,
      );
    }

    for (const tag of snapshot.data.tags) {
      await db.runAsync(
        'INSERT INTO tags (id, user_id, name, created_at) VALUES (?, ?, ?, ?)',
        tag.id,
        tag.user_id,
        tag.name,
        tag.created_at,
      );
    }

    for (const rule of snapshot.data.recurring_rules) {
      await db.runAsync(
        'INSERT INTO recurring_rules (id, user_id, name, type, account_id, category_id, amount, description, frequency, interval, weekday, day_of_month, month, start_date, end_date, next_due, skipped_from, active, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        rule.id,
        rule.user_id,
        rule.name,
        rule.type,
        rule.account_id,
        rule.category_id,
        rule.amount,
        rule.description,
        rule.frequency,
        rule.interval,
        rule.weekday,
        rule.day_of_month,
        rule.month,
        rule.start_date,
        rule.end_date,
        rule.next_due,
        rule.skipped_from,
        rule.active,
        rule.created_at,
        rule.updated_at,
      );
    }

    for (const link of snapshot.data.recurring_rule_tags) {
      await db.runAsync(
        'INSERT INTO recurring_rule_tags (rule_id, tag_id) VALUES (?, ?)',
        link.rule_id,
        link.tag_id,
      );
    }

    for (const transaction of snapshot.data.transactions) {
      await db.runAsync(
        'INSERT INTO transactions (id, account_id, category_id, type, amount, description, photo, date, updated_at, created_at, recurring_rule_id, recurrence_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        transaction.id,
        transaction.account_id,
        transaction.category_id,
        transaction.type,
        transaction.amount,
        transaction.description,
        transaction.photo,
        dateOnlyToTimestamp(transaction.date),
        transaction.updated_at,
        transaction.created_at,
        transaction.recurring_rule_id ?? null,
        transaction.recurrence_date ?? null,
      );
    }

    for (const link of snapshot.data.transaction_tags) {
      await db.runAsync(
        'INSERT INTO transaction_tags (transaction_id, tag_id) VALUES (?, ?)',
        link.transaction_id,
        link.tag_id,
      );
    }

    for (const row of snapshot.data.config) {
      await db.runAsync('INSERT INTO config (key, value) VALUES (?, ?)', row.key, row.value);
    }

    await sanitizeDefaultAccountConfig(db);
  });
}
