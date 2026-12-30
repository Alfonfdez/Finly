import type {
  Account,
  Category,
  DatabaseHandle,
  RecurringRule,
  RecurringRuleTag,
  Tag,
  Transaction,
  TransactionTag,
  User,
} from './types';
import type { BackupSnapshot, ConfigRow } from './backupFormat';
import {
  BACKUP_APP_NAME,
  BACKUP_ERRORS,
  BACKUP_FORMAT_VERSION,
  BACKUP_KIND,
} from '../constants/backup';

export async function buildBackup(
  db: DatabaseHandle,
  schemaVersion: number,
): Promise<BackupSnapshot> {
  // One read transaction keeps the nine tables consistent when a catch-up, import
  // or rule edit commits between the queries.
  let snapshot: BackupSnapshot | null = null;
  await db.withTransactionAsync(async () => {
    const [users, accounts, categories, transactions, tags, transactionTags, recurringRules, recurringRuleTags, config] =
      await Promise.all([
        db.getAllAsync<User>('SELECT * FROM users'),
        db.getAllAsync<Account>('SELECT * FROM accounts'),
        db.getAllAsync<Category>('SELECT * FROM categories'),
        db.getAllAsync<Transaction>('SELECT * FROM transactions'),
        db.getAllAsync<Tag>('SELECT * FROM tags'),
        db.getAllAsync<TransactionTag>('SELECT * FROM transaction_tags'),
        db.getAllAsync<RecurringRule>('SELECT * FROM recurring_rules'),
        db.getAllAsync<RecurringRuleTag>('SELECT * FROM recurring_rule_tags'),
        db.getAllAsync<ConfigRow>('SELECT key, value FROM config'),
      ]);

    snapshot = {
      app: BACKUP_APP_NAME,
      kind: BACKUP_KIND,
      formatVersion: BACKUP_FORMAT_VERSION,
      exportedAt: new Date().toISOString(),
      schema: schemaVersion,
      data: {
        users,
        accounts,
        categories,
        transactions,
        tags,
        transaction_tags: transactionTags,
        recurring_rules: recurringRules,
        recurring_rule_tags: recurringRuleTags,
        config,
        photos: {},
      },
    };
  });
  if (snapshot == null) throw new Error(BACKUP_ERRORS.snapshotNotBuilt);
  return snapshot;
}
