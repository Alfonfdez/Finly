import { describe, it, expect, beforeAll, beforeEach, vi } from 'vitest';
import type { DatabaseHandle } from '../../src/database/types';
import { createSqlJsDatabase, type SqlJsDatabase } from '../../src/database/sqliteWeb';
import { createSchema } from '../../src/database/migrations/001_initial';
import { seedDataInner } from '../../src/database/migrations/002_seed';
import { seedConfigInner } from '../../src/database/migrations/003_config';
import { createRecurringSchema } from '../../src/database/migrations/004_recurring';
import {
  BACKUP_FORMAT_VERSION,
  BACKUP_VALIDATION_CODES,
  BackupValidationError,
  applyBackup,
  assertImportableBackup,
  buildBackup,
  parseBackup,
  serializeBackup,
} from '../../src/database/backup';
import { MAX_BACKUP_BYTES } from '../../src/constants/types';
import {
  exportBackup,
  importBackup,
} from '../../src/database/backupService';

const dbHolder = vi.hoisted(() => ({ db: null as SqlJsDatabase | null }));

vi.mock('expo-sqlite', async () => {
  const mod = await import('./sqliteMock');
  return { openDatabaseSync: mod.openDatabaseSync };
});

vi.mock('../../src/database/database', () => ({
  getDatabase: async () => dbHolder.db,
  initDatabase: async () => dbHolder.db,
  SCHEMA_VERSION: 5,
}));

const photoStorageMock = vi.hoisted(() => ({
  files: new Map<string, string>(),
  sizes: [] as { name: string; size: number }[],
  reads: [] as string[],
  writes: [] as { name: string; base64: string }[],
  deleted: [] as string[],
}));

vi.mock('../../src/utils/photoStorage', () => ({
  appPhotoUri: (name: string) => `file:///doc/photos/${name}`,
  canonicalPhotoExists: (name: string) => photoStorageMock.files.has(name),
  listStoredPhotoFiles: () => photoStorageMock.sizes,
  readStoredPhotoBase64: async (name: string) => {
    photoStorageMock.reads.push(name);
    const value = photoStorageMock.files.get(name);
    if (value === undefined) throw new Error('missing photo');
    return value;
  },
  storedPhotoUri: (name: string) =>
    (photoStorageMock.files.has(name) ? `file:///doc/photos/${name}` : null),
  writeStoredPhotoBase64: (name: string, base64: string) => {
    photoStorageMock.writes.push({ name, base64 });
    photoStorageMock.files.set(name, base64);
    return `file:///doc/photos/${name}`;
  },
}));

vi.mock('../../src/utils/photoUtils', () => ({
  deletePhotoFile: async (uri: string) => {
    photoStorageMock.deleted.push(uri);
  },
}));

// Evaluate the expo-sqlite mock factory now (registry intact) so its dynamic
// import of sqliteMock resolves to the same module instance the test file uses.
await import('expo-sqlite');

const SCHEMA_VERSION = 5;
const TABLES = [
  'users',
  'accounts',
  'categories',
  'transactions',
  'tags',
  'transaction_tags',
  'recurring_rules',
  'recurring_rule_tags',
  'config',
];

beforeAll(async () => {
  await createSqlJsDatabase(null, null);
});

async function boot(): Promise<SqlJsDatabase> {
  const db = await createSqlJsDatabase(null, null);
  await db.execAsync('PRAGMA foreign_keys = ON;');
  await createSchema(db);
  await seedDataInner(db);
  await seedConfigInner(db);
  await createRecurringSchema(db);
  return db;
}

async function countRows(db: DatabaseHandle, table: string): Promise<number> {
  const row = await db.getFirstAsync<{ n: number }>(`SELECT COUNT(*) AS n FROM ${table}`);
  return row?.n ?? 0;
}

async function dump(db: DatabaseHandle): Promise<Record<string, unknown[]>> {
  const out: Record<string, unknown[]> = {};
  for (const table of TABLES) {
    out[table] = await db.getAllAsync(`SELECT * FROM ${table} ORDER BY rowid`);
  }
  return out;
}

function snapshotWith(
  overrides: Partial<Record<'app' | 'kind' | 'formatVersion' | 'schema', unknown>> = {},
  data: Record<string, unknown> | null = null,
): string {
  return JSON.stringify({
    app: 'Finly',
    kind: 'backup',
    formatVersion: BACKUP_FORMAT_VERSION,
    exportedAt: new Date().toISOString(),
    schema: SCHEMA_VERSION,
    data: data ?? { users: [], accounts: [], categories: [], transactions: [], tags: [], transaction_tags: [], config: [] },
    ...overrides,
  });
}

describe('backup snapshot', () => {
  it('builds a snapshot whose collections match the schema tables', async () => {
    const db = await boot();
    const snapshot = await buildBackup(db, SCHEMA_VERSION);
    expect(Object.keys(snapshot.data).sort()).toEqual([...TABLES, 'photos'].sort());
    expect(snapshot.data.photos).toEqual({});
    expect(snapshot.app).toBe('Finly');
    expect(snapshot.kind).toBe('backup');
    expect(snapshot.formatVersion).toBe(BACKUP_FORMAT_VERSION);
    expect(snapshot.schema).toBe(SCHEMA_VERSION);
    db.close();
  });

  it('serialize/parse round-trips a snapshot byte-for-byte', async () => {
    const db = await boot();
    const snapshot = await buildBackup(db, SCHEMA_VERSION);
    const parsed = parseBackup(serializeBackup(snapshot));
    expect(parsed).toEqual(snapshot);
    db.close();
  });

  it('exports an empty database as valid', async () => {
    const db = await createSqlJsDatabase(null, null);
    await db.execAsync('PRAGMA foreign_keys = ON;');
    await createSchema(db);
    await createRecurringSchema(db);
    const snapshot = await buildBackup(db, SCHEMA_VERSION);
    for (const table of TABLES) {
      expect(snapshot.data[table as keyof typeof snapshot.data]).toEqual([]);
    }
    db.close();
  });
});

describe('backup round-trip', () => {
  it('restores every table exactly, including photo data URIs and tag links', async () => {
    const source = await boot();
    await source.runAsync(
      'INSERT INTO transactions (account_id, category_id, type, amount, description, photo, date, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      1,
      3,
      'expense',
      12.5,
      'Cafe',
      '["data:image/jpeg;base64,AAAA","data:image/png;base64,BBBB"]',
      '2026-08-08 00:00:00',
      '2026-08-08 10:00:00',
    );
    const tagId = (
      await source.runAsync("INSERT INTO tags (user_id, name, created_at) VALUES (1, 'work', '2026-08-08')")
    ).lastInsertRowId;
    const transactionId = (
      await source.getFirstAsync<{ id: number }>("SELECT id FROM transactions WHERE description = 'Cafe'")
    )?.id as number;
    await source.runAsync('INSERT INTO transaction_tags (transaction_id, tag_id) VALUES (?, ?)', transactionId, tagId);

    const snapshot = await buildBackup(source, SCHEMA_VERSION);

    const target = await boot();
    await applyBackup(target, snapshot);

    expect(await dump(target)).toEqual(await dump(source));

    const photo = await target.getFirstAsync<{ photo: string | null }>('SELECT photo FROM transactions');
    expect(photo?.photo).toBe('["data:image/jpeg;base64,AAAA","data:image/png;base64,BBBB"]');
    expect(await countRows(target, 'transaction_tags')).toBe(1);
    source.close();
    target.close();
  });

  it('normalizes legacy date-only transaction dates on import', async () => {
    const source = await boot();
    await source.runAsync(
      "INSERT INTO transactions (account_id, category_id, type, amount, description, date, created_at) VALUES (1, 3, 'expense', 5, 'Legacy', '2026-08-08', '2026-08-08 10:00:00')",
    );
    const snapshot = await buildBackup(source, SCHEMA_VERSION);
    const target = await boot();
    await applyBackup(target, snapshot);
    const row = await target.getFirstAsync<{ date: string }>("SELECT date FROM transactions WHERE description = 'Legacy'");
    expect(row?.date).toBe('2026-08-08 00:00:00');
    source.close();
    target.close();
  });

  it('applies a snapshot to an empty database', async () => {
    const source = await boot();
    const snapshot = await buildBackup(source, SCHEMA_VERSION);
    const target = await createSqlJsDatabase(null, null);
    await target.execAsync('PRAGMA foreign_keys = ON;');
    await createSchema(target);
    await createRecurringSchema(target);
    await applyBackup(target, snapshot);
    expect(await countRows(target, 'users')).toBe(1);
    expect(await countRows(target, 'accounts')).toBe(2);
    expect(await countRows(target, 'categories')).toBe(31);
    source.close();
    target.close();
  });

  it('round-trips recurring rules, their tags and generated transactions', async () => {
    const source = await boot();
    const tagId = (
      await source.runAsync("INSERT INTO tags (user_id, name, created_at) VALUES (1, 'home', '2026-01-01')")
    ).lastInsertRowId;
    const ruleId = (
      await source.runAsync(
        "INSERT INTO recurring_rules (user_id, name, type, account_id, category_id, amount, description, frequency, interval, weekday, day_of_month, month, start_date, end_date, next_due, skipped_from, active, created_at, updated_at) VALUES (1, 'Rent', 'expense', 1, 3, 100, 'Rent', 'monthly', 1, NULL, 2, NULL, '2026-01-02', NULL, '2026-03-02', '2026-02-02', 1, '2026-01-01', NULL)",
      )
    ).lastInsertRowId;
    await source.runAsync('INSERT INTO recurring_rule_tags (rule_id, tag_id) VALUES (?, ?)', ruleId, tagId);
    await source.runAsync(
      "INSERT INTO transactions (account_id, category_id, type, amount, description, date, created_at, recurring_rule_id, recurrence_date) VALUES (1, 3, 'expense', 100, 'Rent', '2026-01-02 00:00:00', '2026-01-02', ?, '2026-01-02')",
      ruleId,
    );

    const snapshot = await buildBackup(source, SCHEMA_VERSION);
    const target = await boot();
    await applyBackup(target, snapshot);

    expect(await dump(target)).toEqual(await dump(source));
    expect(await countRows(target, 'recurring_rules')).toBe(1);
    expect(await countRows(target, 'recurring_rule_tags')).toBe(1);
    const tx = await target.getFirstAsync<{ recurring_rule_id: number; recurrence_date: string }>(
      'SELECT recurring_rule_id, recurrence_date FROM transactions',
    );
    expect(tx?.recurring_rule_id).toBe(ruleId);
    expect(tx?.recurrence_date).toBe('2026-01-02');
    source.close();
    target.close();
  });

  it('imports a pre-028 (schema 3) snapshot without the recurring collections', async () => {
    const source = await boot();
    const full = await buildBackup(source, SCHEMA_VERSION);
    const { recurring_rules: _rules, recurring_rule_tags: _links, ...data } = full.data;
    void _rules;
    void _links;
    const legacy = JSON.stringify({ ...full, schema: 3, data });

    const target = await boot();
    await applyBackup(target, parseBackup(legacy));
    expect(await countRows(target, 'users')).toBe(1);
    expect(await countRows(target, 'recurring_rules')).toBe(0);
    source.close();
    target.close();
  });
});

describe('backup validation', () => {
  it('rejects malformed JSON with the invalid_json code', () => {
    try {
      parseBackup('{not json');
      throw new Error('expected to throw');
    } catch (error) {
      expect(error).toBeInstanceOf(BackupValidationError);
      expect((error as BackupValidationError).code).toBe('invalid_json');
    }
  });

  it('rejects a wrong app/kind/formatVersion with the invalid_format code', () => {
    for (const overrides of [{ app: 'Other' }, { kind: 'dump' }, { formatVersion: 3 }]) {
      try {
        parseBackup(snapshotWith(overrides));
        throw new Error('expected to throw');
      } catch (error) {
        expect(error).toBeInstanceOf(BackupValidationError);
        expect((error as BackupValidationError).code).toBe('invalid_format');
      }
    }
  });

  it('accepts format-1 snapshots without a photos payload and defaults photos to an empty map', () => {
    const base = JSON.parse(snapshotWith()) as { formatVersion: number };
    base.formatVersion = 1;
    const parsed = parseBackup(JSON.stringify(base));
    expect(parsed.formatVersion).toBe(1);
    expect(parsed.data.photos).toEqual({});
  });

  it('accepts embedded photos but rejects malformed photos payloads', () => {
    const base = JSON.parse(snapshotWith()) as { data: Record<string, unknown> };
    const contentName = `photo_${'f'.repeat(64)}.jpg`;
    const valid = {
      ...base,
      data: {
        ...base.data,
        photos: {
          'photo_1_0.jpg': 'data:image/jpeg;base64,QUJD',
          [contentName]: 'data:image/jpeg;base64,REVG',
        },
      },
    };
    expect(parseBackup(JSON.stringify(valid)).data.photos).toEqual(valid.data.photos);

    for (const photos of [
      { 'photo_1_0.jpg': 'https://example.com/a.jpg' },
      { 'photo_1_0.jpg': 'file:///data/photo_1_0.jpg' },
      { 'photo_1_0.jpg': 'data:text/plain;base64,QUJD' },
      { 'other.jpg': 'data:image/jpeg;base64,QUJD' },
      { 'photo_1_0.jpg': 42 },
      ['data:image/jpeg;base64,QUJD'],
      null,
    ]) {
      const bad = { ...base, data: { ...base.data, photos } };
      expect(() => parseBackup(JSON.stringify(bad))).toThrow(BackupValidationError);
    }
  });

  it('rejects a backup whose UTF-8 bytes exceed the cap even when UTF-16 length does not', () => {
    // Each euro sign is one UTF-16 code unit but three UTF-8 bytes, so the JS
    // string length stays below the cap while the byte size crosses it.
    const json = '€'.repeat(Math.ceil(MAX_BACKUP_BYTES / 3));
    expect(json.length).toBeLessThan(MAX_BACKUP_BYTES);
    try {
      parseBackup(json);
      throw new Error('expected to throw');
    } catch (error) {
      expect(error).toBeInstanceOf(BackupValidationError);
      expect((error as BackupValidationError).code).toBe('too_large');
    }
  });

  it('rejects rows that violate the row schemas', () => {
    const bad = snapshotWith({}, {
      users: [],
      accounts: [],
      categories: [],
      transactions: [{ id: 1, account_id: 1, category_id: 1, type: 'invalid', amount: -5, description: null, photo: null, date: '', created_at: '', updated_at: null }],
      tags: [],
      transaction_tags: [],
      config: [],
    });
    expect(() => parseBackup(bad)).toThrow(BackupValidationError);
  });

  it('rejects recurring rules with an invalid interval, date or order', async () => {
    const db = await boot();
    const snapshot = await buildBackup(db, SCHEMA_VERSION);
    db.close();

    const rule: (typeof snapshot.data.recurring_rules)[number] = {
      id: 1,
      user_id: 1,
      name: 'Rule',
      type: 'expense',
      account_id: 1,
      category_id: 1,
      amount: 10,
      description: null,
      frequency: 'daily',
      interval: 1,
      weekday: null,
      day_of_month: null,
      month: null,
      start_date: '2026-01-01',
      end_date: null,
      next_due: '2026-01-01',
      skipped_from: null,
      active: 1,
      created_at: '2026-01-01',
      updated_at: null,
    };

    const expectInvalid = (mutate: (copy: typeof snapshot) => void) => {
      const copy = structuredClone(snapshot);
      mutate(copy);
      try {
        assertImportableBackup(copy);
        throw new Error('expected to throw');
      } catch (error) {
        expect(error).toBeInstanceOf(BackupValidationError);
        expect((error as BackupValidationError).code).toBe('invalid_format');
      }
    };

    expectInvalid(copy => { copy.data.recurring_rules = [{ ...rule, interval: 100 }]; });
    expectInvalid(copy => { copy.data.recurring_rules = [{ ...rule, start_date: '2026-01-01 00:00:00' }]; });
    expectInvalid(copy => { copy.data.recurring_rules = [{ ...rule, end_date: '2025-12-31' }]; });
    expectInvalid(copy => { copy.data.recurring_rules = [{ ...rule, next_due: '2025-12-31' }]; });
    expectInvalid(copy => { copy.data.recurring_rules = [{ ...rule, weekday: 7 }]; });
    expectInvalid(copy => { copy.data.recurring_rules = [{ ...rule, day_of_month: 0 }]; });
    expectInvalid(copy => { copy.data.recurring_rules = [{ ...rule, month: 13 }]; });
    expectInvalid(copy => { copy.data.recurring_rules = [{ ...rule, active: 2 }]; });
    expectInvalid(copy => { copy.data.recurring_rules = [{ ...rule, account_id: 999 }]; });
    const totalAccount = snapshot.data.accounts.find(account => account.is_total === 1)!;
    expectInvalid(copy => { copy.data.recurring_rules = [{ ...rule, account_id: totalAccount.id }]; });
    expectInvalid(copy => {
      copy.data.recurring_rules = [{
        ...rule,
        frequency: 'weekly',
        next_due: '2026-01-02',
      }];
    });
    expectInvalid(copy => {
      copy.data.recurring_rules = [{
        ...rule,
        start_date: '2020-01-01',
        next_due: '2020-01-01',
      }];
    });
  });

  it('rejects duplicate rows, config keys and multiple Total accounts', async () => {
    const db = await boot();
    const snapshot = await buildBackup(db, SCHEMA_VERSION);
    db.close();

    const expectInvalid = (mutate: (copy: typeof snapshot) => void) => {
      const copy = structuredClone(snapshot);
      mutate(copy);
      expect(() => assertImportableBackup(copy)).toThrow(BackupValidationError);
    };

    expectInvalid(copy => { copy.data.accounts.push({ ...copy.data.accounts[0] }); });
    expectInvalid(copy => { copy.data.config.push({ ...copy.data.config[0] }); });
    expectInvalid(copy => { copy.data.config.push({ key: 'unknown_key', value: 'x' }); });
    expectInvalid(copy => { copy.data.config[0].value = 'x'.repeat(100_001); });
    expectInvalid(copy => { copy.data.accounts = copy.data.accounts.map(account => ({ ...account, is_total: 1 })); });
  });

  it('rejects missing foreign keys, Total-account transactions and broken tag links', async () => {
    const db = await boot();
    const tag = await db.runAsync("INSERT INTO tags (user_id, name, created_at) VALUES (1, 'test', '2026-08-08')");
    const result = await db.runAsync(
      "INSERT INTO transactions (account_id, category_id, type, amount, date, created_at) VALUES (1, 3, 'expense', 10, '2026-08-08', '2026-08-08')",
    );
    await db.runAsync('INSERT INTO transaction_tags (transaction_id, tag_id) VALUES (?, ?)', result.lastInsertRowId, tag.lastInsertRowId);
    const snapshot = await buildBackup(db, SCHEMA_VERSION);
    db.close();

    const expectInvalid = (mutate: (copy: typeof snapshot) => void) => {
      const copy = structuredClone(snapshot);
      mutate(copy);
      expect(() => assertImportableBackup(copy)).toThrow(BackupValidationError);
    };
    const totalAccount = snapshot.data.accounts.find(account => account.is_total === 1)!;
    const transaction = snapshot.data.transactions[0];
    const tagLink = snapshot.data.transaction_tags[0];

    expectInvalid(copy => { copy.data.transactions[0].account_id = 999; });
    expectInvalid(copy => { copy.data.transactions[0].account_id = totalAccount.id; });
    expectInvalid(copy => { copy.data.transactions[0].recurring_rule_id = 999; copy.data.transactions[0].recurrence_date = transaction.date.slice(0, 10); });
    expectInvalid(copy => { copy.data.transaction_tags = [{ ...tagLink, transaction_id: 999 }]; });
    expectInvalid(copy => { copy.data.transaction_tags = [{ ...tagLink, tag_id: 999 }]; });
    expectInvalid(copy => { copy.data.recurring_rule_tags = [{ rule_id: 999, tag_id: tagLink.tag_id }]; });
  });

  it('applyBackup refuses an incomplete snapshot even when called directly', async () => {
    const db = await boot();
    const incomplete = parseBackup(snapshotWith());
    await expect(applyBackup(db, incomplete)).rejects.toMatchObject({ code: 'incomplete' });
    expect(await countRows(db, 'accounts')).toBeGreaterThan(0);
    db.close();
  });
  it('accepts a complete snapshot and rejects one missing the required rows', async () => {
    const db = await boot();
    const snapshot = await buildBackup(db, SCHEMA_VERSION);
    db.close();

    expect(() => assertImportableBackup(snapshot)).not.toThrow();

    const expectIncomplete = (mutate: (copy: typeof snapshot) => void) => {
      const copy = structuredClone(snapshot);
      mutate(copy);
      try {
        assertImportableBackup(copy);
        throw new Error('expected to throw');
      } catch (error) {
        expect(error).toBeInstanceOf(BackupValidationError);
        expect((error as BackupValidationError).code).toBe('incomplete');
      }
    };

    expectIncomplete(copy => { copy.data.users = []; });
    expectIncomplete(copy => { copy.data.users = [{ ...copy.data.users[0], id: 5 }]; });
    expectIncomplete(copy => { copy.data.accounts = []; });
    expectIncomplete(copy => { copy.data.accounts = copy.data.accounts.filter(a => a.is_total === 1); });
    expectIncomplete(copy => { copy.data.accounts = copy.data.accounts.map(a => ({ ...a, user_id: 2 })); });
    expectIncomplete(copy => { copy.data.categories = copy.data.categories.filter(c => c.type !== 'expense'); });
    expectIncomplete(copy => { copy.data.categories = copy.data.categories.filter(c => c.type !== 'income'); });
  });
  it('rejects invalid transaction dates and category type mismatches', async () => {
    const source = await boot();
    await source.runAsync(
      "INSERT INTO transactions (account_id, category_id, type, amount, description, date, created_at) VALUES (1, 3, 'expense', 5, 'Lunch', '2026-08-08 00:00:00', '2026-08-08 10:00:00')",
    );
    const snapshot = await buildBackup(source, SCHEMA_VERSION);
    source.close();

    const expectInvalid = (mutate: (copy: typeof snapshot) => void) => {
      const copy = structuredClone(snapshot);
      mutate(copy);
      expect(() => assertImportableBackup(copy)).toThrow(BackupValidationError);
    };
    expectInvalid(copy => { copy.data.transactions[0].date = '08/08/2026'; });
    expectInvalid(copy => { copy.data.transactions[0].date = '2026-08-08 25:00:00'; });
    expectInvalid(copy => {
      const income = copy.data.categories.find(category => category.type === 'income');
      if (!income) throw new Error('missing income category');
      copy.data.transactions[0].category_id = income.id;
      copy.data.transactions[0].type = 'expense';
    });
  });

  it('accepts 2.1 photo values and rejects malicious photo paths', async () => {
    const source = await boot();
    await source.runAsync(
      "INSERT INTO transactions (account_id, category_id, type, amount, description, date, created_at) VALUES (1, 3, 'expense', 5, 'Lunch', '2026-08-08 00:00:00', '2026-08-08 10:00:00')",
    );
    const snapshot = await buildBackup(source, SCHEMA_VERSION);
    source.close();

    const accept = (photo: string) => {
      const copy = structuredClone(snapshot);
      copy.data.transactions[0].photo = photo;
      expect(() => assertImportableBackup(copy)).not.toThrow();
    };
    accept(JSON.stringify(['file:///data/user/0/app/files/photo_123_0.jpg']));
    accept(JSON.stringify([`file:///data/user/0/app/files/photos/photo_${'a'.repeat(64)}.jpg`]));
    accept(JSON.stringify(['data:image/png;base64,AAAA']));
    accept(JSON.stringify(['data:image/heic;base64,AAAA']));

    const reject = (photo: string) => {
      const copy = structuredClone(snapshot);
      copy.data.transactions[0].photo = photo;
      expect(() => assertImportableBackup(copy)).toThrow(BackupValidationError);
    };
    reject('file:///data/user/0/app/files/SQLite/Finly.db');
    reject('file:///data/user/0/app/files/finly-backup-2026-10-28.json');
    reject('https://example.com/photo.jpg');
    reject(JSON.stringify([null]));
    reject(JSON.stringify([1]));
    reject(JSON.stringify({ uri: 'file:///data/user/0/app/files/photo_1_0.jpg' }));
  });

  it('rolls back on an FK-violating snapshot and leaves existing data unchanged', async () => {
    const source = await boot();
    const snapshot = await buildBackup(source, SCHEMA_VERSION);
    snapshot.data.transactions.push({
      id: 9999,
      account_id: 424242,
      category_id: 1,
      type: 'expense',
      amount: 5,
      description: 'orphan',
      photo: null,
      date: '2026-08-08',
      created_at: '2026-08-08',
      updated_at: null,
    });

    const target = await boot();
    await expect(applyBackup(target, snapshot)).rejects.toThrow();
    expect(await countRows(target, 'transactions')).toBe(0);
    expect(await countRows(target, 'accounts')).toBe(2);
    expect(await countRows(target, 'categories')).toBe(31);
    source.close();
    target.close();
  });

  it('nulls default-account config keys referencing missing or total accounts', async () => {
    const source = await boot();
    await source.runAsync(
      "INSERT INTO config (key, value) VALUES ('home_default_account_id', '424242') ON CONFLICT(key) DO UPDATE SET value = excluded.value",
    );
    await source.runAsync(
      "INSERT INTO config (key, value) VALUES ('add_default_account_id', '2') ON CONFLICT(key) DO UPDATE SET value = excluded.value",
    );
    const snapshot = await buildBackup(source, SCHEMA_VERSION);

    const target = await createSqlJsDatabase(null, null);
    await target.execAsync('PRAGMA foreign_keys = ON;');
    await createSchema(target);
    await createRecurringSchema(target);
    await applyBackup(target, snapshot);

    const rows = await target.getAllAsync<{ key: string; value: string }>(
      "SELECT key, value FROM config WHERE key IN ('home_default_account_id', 'add_default_account_id') ORDER BY key",
    );
    expect(rows).toEqual([
      { key: 'add_default_account_id', value: 'null' },
      { key: 'home_default_account_id', value: 'null' },
    ]);
    source.close();
    target.close();
  });

  it('keeps default-account config keys that reference existing accounts', async () => {
    const source = await boot();
    await source.runAsync(
      "INSERT INTO config (key, value) VALUES ('home_default_account_id', '1') ON CONFLICT(key) DO UPDATE SET value = excluded.value",
    );
    const snapshot = await buildBackup(source, SCHEMA_VERSION);

    const target = await createSqlJsDatabase(null, null);
    await target.execAsync('PRAGMA foreign_keys = ON;');
    await createSchema(target);
    await createRecurringSchema(target);
    await applyBackup(target, snapshot);

    const row = await target.getFirstAsync<{ value: string }>(
      "SELECT value FROM config WHERE key = 'home_default_account_id'",
    );
    expect(row?.value).toBe('1');
    source.close();
    target.close();
  });
});

describe('backup facades', () => {
  beforeEach(async () => {
    dbHolder.db = await boot();
    photoStorageMock.files.clear();
    photoStorageMock.sizes.length = 0;
    photoStorageMock.reads.length = 0;
    photoStorageMock.writes.length = 0;
    photoStorageMock.deleted.length = 0;
  });

  it('rejects backups from a newer app version with the newer_version code without touching data', async () => {
    const db = dbHolder.db as SqlJsDatabase;
    const before = await countRows(db, 'accounts');
    await expect(importBackup(snapshotWith({ schema: 99 }))).rejects.toMatchObject({
      name: 'BackupValidationError',
      code: 'newer_version',
    });
    expect(await countRows(db, 'accounts')).toBe(before);
  });

  it('rejects an incomplete backup before touching the data', async () => {
    const db = dbHolder.db as SqlJsDatabase;
    const before = await dump(db);

    await expect(importBackup(snapshotWith())).rejects.toMatchObject({
      name: 'BackupValidationError',
      code: 'incomplete',
    });

    expect(await dump(db)).toEqual(before);
  });
  it('round-trips through exportBackup/importBackup', async () => {
    const db = dbHolder.db as SqlJsDatabase;
    const before = await countRows(db, 'transactions');
    await db.runAsync(
      "INSERT INTO transactions (account_id, category_id, type, amount, date, created_at) VALUES (1, 3, 'expense', 10, '2026-08-08', '2026-08-08')",
    );
    const json = await exportBackup();
    await db.runAsync('DELETE FROM transactions');
    expect(await countRows(db, 'transactions')).toBe(0);
    await importBackup(json);
    expect(await countRows(db, 'transactions')).toBe(before + 1);
  });

  it('exports format 2 with embedded photo files and restores them on import', async () => {
    const db = dbHolder.db as SqlJsDatabase;
    const photoUri = 'file:///doc/photos/photo_1_0.jpg';
    await db.runAsync(
      "INSERT INTO transactions (account_id, category_id, type, amount, photo, date, created_at) VALUES (1, 3, 'expense', 10, ?, '2026-08-08', '2026-08-08')",
      JSON.stringify([photoUri]),
    );
    photoStorageMock.files.set('photo_1_0.jpg', 'QUJD');
    photoStorageMock.sizes.push({ name: 'photo_1_0.jpg', size: 3 });

    const json = await exportBackup();
    const exported = JSON.parse(json) as { formatVersion: number; data: { photos: Record<string, string> } };
    expect(exported.formatVersion).toBe(2);
    expect(exported.data.photos).toEqual({ 'photo_1_0.jpg': 'data:image/jpeg;base64,QUJD' });

    // A fresh installation has neither the row nor the local photo file.
    await db.runAsync('DELETE FROM transactions');
    photoStorageMock.files.clear();
    photoStorageMock.sizes.length = 0;

    await expect(importBackup(json)).resolves.toEqual({ missingPhotos: 0 });
    expect(photoStorageMock.writes).toContainEqual({ name: 'photo_1_0.jpg', base64: 'QUJD' });
    const row = await db.getFirstAsync<{ photo: string }>('SELECT photo FROM transactions');
    expect(JSON.parse(row?.photo ?? '[]')).toEqual([photoUri]);
  });

  it('exports a shared content-addressed photo once and imports both name formats', async () => {
    const db = dbHolder.db as SqlJsDatabase;
    const contentName = `photo_${'c'.repeat(64)}.jpg`;
    const contentUri = `file:///doc/photos/${contentName}`;
    await db.runAsync(
      "INSERT INTO transactions (account_id, category_id, type, amount, description, photo, date, created_at) VALUES (1, 3, 'expense', 10, 'One', ?, '2026-08-09', '2026-08-09')",
      JSON.stringify([contentUri]),
    );
    await db.runAsync(
      "INSERT INTO transactions (account_id, category_id, type, amount, description, photo, date, created_at) VALUES (1, 3, 'expense', 20, 'Two', ?, '2026-08-10', '2026-08-10')",
      JSON.stringify([contentUri]),
    );
    photoStorageMock.files.set(contentName, 'QUJD');
    photoStorageMock.sizes.push({ name: contentName, size: 3 });

    const json = await exportBackup();
    const exported = JSON.parse(json) as { data: { photos: Record<string, string> } };
    expect(Object.keys(exported.data.photos)).toEqual([contentName]);
    expect(exported.data.photos[contentName]).toBe('data:image/jpeg;base64,QUJD');

    await db.runAsync('DELETE FROM transactions');
    photoStorageMock.files.clear();
    photoStorageMock.sizes.length = 0;
    photoStorageMock.writes.length = 0;

    await expect(importBackup(json)).resolves.toEqual({ missingPhotos: 0 });
    expect(photoStorageMock.writes).toEqual([{ name: contentName, base64: 'QUJD' }]);
    const rows = await db.getAllAsync<{ photo: string }>('SELECT photo FROM transactions ORDER BY id');
    expect(rows.map(row => JSON.parse(row.photo))).toEqual([[contentUri], [contentUri]]);
  });

  it('imports a format-1 backup and reports missing photo files', async () => {
    const db = dbHolder.db as SqlJsDatabase;
    await db.runAsync(
      "INSERT INTO transactions (account_id, category_id, type, amount, photo, date, created_at) VALUES (1, 3, 'expense', 10, ?, '2026-08-08', '2026-08-08')",
      JSON.stringify(['file:///old-device/files/photo_9_0.jpg']),
    );
    const snapshot = await buildBackup(db, SCHEMA_VERSION);
    const legacy = { ...snapshot, formatVersion: 1, data: { ...snapshot.data } } as Record<string, unknown> & {
      data: Record<string, unknown>;
    };
    delete legacy.data.photos;
    photoStorageMock.files.clear();

    await expect(importBackup(JSON.stringify(legacy))).resolves.toEqual({ missingPhotos: 1 });
    const row = await db.getFirstAsync<{ photo: string }>('SELECT photo FROM transactions');
    expect(JSON.parse(row?.photo ?? '[]')).toEqual(['file:///doc/photos/photo_9_0.jpg']);
  });

  it('refuses to export a backup whose estimated embedded size exceeds the cap', async () => {
    photoStorageMock.sizes.push({ name: 'photo_1_0.jpg', size: MAX_BACKUP_BYTES });
    await expect(exportBackup()).rejects.toMatchObject({ name: 'BackupTooLargeError' });
    expect(photoStorageMock.reads).toEqual([]);
  });

  it('pins the backup validation codes', () => {
    expect(BACKUP_VALIDATION_CODES).toEqual({
      invalidJson: 'invalid_json',
      invalidFormat: 'invalid_format',
      newerVersion: 'newer_version',
      incomplete: 'incomplete',
      tooLarge: 'too_large',
    });
  });
});
