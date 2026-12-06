import type { DatabaseBindValue, DatabaseHandle } from '../types';

const PROXY_METHODS = {
  run: 'run',
  all: 'all',
  values: 'values',
  get: 'get',
} as const;

export type ProxyMethod = (typeof PROXY_METHODS)[keyof typeof PROXY_METHODS];

interface DrizzleRunResult {
  lastInsertRowId: number;
  changes: number;
}

export type SqliteProxyCallback = (
  sql: string,
  params: unknown[],
  method: ProxyMethod,
) => Promise<{ rows: unknown[] }>;

function toPositionalArray(row: Record<string, unknown>): unknown[] {
  return Object.values(row);
}

export function createSqliteProxyCallback(
  getHandle: () => Promise<DatabaseHandle>,
): SqliteProxyCallback {
  return async (sql, params, method) => {
    const db = await getHandle();
    const values = params as DatabaseBindValue[];

    switch (method) {
      case PROXY_METHODS.run: {
        const result = await db.runAsync(sql, ...values);
        return { rows: [{ lastInsertRowId: result.lastInsertRowId, changes: result.changes }] };
      }
      case PROXY_METHODS.get: {
        const row = await db.getFirstAsync<Record<string, unknown>>(sql, ...values);
        return { rows: row ? toPositionalArray(row) : (null as unknown as unknown[]) };
      }
      case PROXY_METHODS.values: {
        const rows = await db.getAllAsync<Record<string, unknown>>(sql, ...values);
        return { rows: rows.map(toPositionalArray) };
      }
      default: {
        const rows = await db.getAllAsync<Record<string, unknown>>(sql, ...values);
        return { rows: rows.map(toPositionalArray) };
      }
    }
  };
}

export function runResultOf(result: { rows?: unknown[] }): DrizzleRunResult {
  const row = result.rows?.[0] as Partial<DrizzleRunResult> | undefined;
  return { lastInsertRowId: row?.lastInsertRowId ?? 0, changes: row?.changes ?? 0 };
}
