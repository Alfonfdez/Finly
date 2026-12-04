import { ERROR_PREFIXES, logError } from '../utils/errors';
import type { DatabaseBindValue, DatabaseHandle } from './types';

/**
 * SQLite has a single connection: only one explicit transaction can be open at a
 * time. Every `withTransactionAsync` call goes through this queue, so a long
 * reconciliation run can never overlap a reset, an import or a config save
 * ("cannot start a transaction within a transaction" / phantom rollbacks).
 *
 * Statements are queued too: expo-sqlite prepares, runs and finalizes one native
 * statement per call, and two of them overlapping on the same connection can
 * release a shared object another call is still using
 * (`ERR_USING_RELEASED_SHARED_OBJECT`).
 *
 * Never call `runExclusiveDb` from inside a task: a nested call would queue
 * behind itself and never resolve.
 */
let queue: Promise<unknown> = Promise.resolve();
/** >0 while a queued operation (transaction or serialized write) owns the queue. */
let operationDepth = 0;

async function runOwned<T>(task: () => Promise<T>): Promise<T> {
  operationDepth += 1;
  try {
    return await task();
  } finally {
    operationDepth -= 1;
  }
}

function enqueue<T>(task: () => Promise<T>): Promise<T> {
  const run = queue.then(
    () => runOwned(task),
    () => runOwned(task),
  );
  queue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

export function runExclusiveDb<T>(task: () => Promise<T>): Promise<T> {
  return enqueue(task);
}

/** Serialize a standalone write with the same queue used by explicit transactions. */
export function runExclusiveWrite<T>(task: () => Promise<T>): Promise<T> {
  return runExclusiveDb(task);
}

/**
 * Errors raised while preparing the native statement, before any SQL runs. Retrying
 * them is safe (nothing was executed) and recovers a transient shared-object race.
 */
const RETRYABLE_STATEMENT_CODES = ['ERR_USING_RELEASED_SHARED_OBJECT'];

function isRetryableStatementError(error: unknown): boolean {
  if (typeof error !== 'object' || error === null) return false;
  const code = (error as { code?: unknown }).code;
  return typeof code === 'string' && RETRYABLE_STATEMENT_CODES.includes(code);
}

async function runStatementTask<T>(task: () => Promise<T>): Promise<T> {
  try {
    return await task();
  } catch (error) {
    if (!isRetryableStatementError(error)) throw error;
    logError(ERROR_PREFIXES.statementRetry, error);
    return task();
  }
}

/**
 * One single statement. It waits its turn unless a queued operation already owns
 * the queue — a transaction's own statements, or a read issued while one is open.
 * Running those inline keeps expo-sqlite's "statements join the open transaction"
 * semantics and avoids queueing behind the slot the current task holds.
 */
export function runStatement<T>(task: () => Promise<T>): Promise<T> {
  if (operationDepth > 0) return runStatementTask(task);
  return enqueue(() => runStatementTask(task));
}

type AnyAsyncFn = (...args: unknown[]) => Promise<unknown>;

/**
 * Wrap selected direct-write methods of a repository with the shared write queue.
 * Never wrap a method that is called from inside an explicit transaction: the
 * transaction already holds the queue and the nested call would deadlock.
 */
export function serializeWrites<T extends object>(repo: T, methods: readonly (keyof T)[]): T {
  const wrapped = { ...repo } as Record<string, unknown>;
  for (const method of methods) {
    const fn = repo[method];
    if (typeof fn !== 'function') continue;
    wrapped[method as string] = (...args: unknown[]) =>
      runExclusiveWrite(() => (fn as AnyAsyncFn)(...args));
  }
  return wrapped as T;
}

/**
 * Make every statement and transaction of `handle` wait for the previous one.
 * Transactions keep the queue for their whole task; the statements they issue
 * (drizzle goes through this same handle) run inline instead of deadlocking.
 */
export function serializeTransactions(handle: DatabaseHandle): DatabaseHandle {
  return {
    execAsync: source => runStatement(() => handle.execAsync(source)),
    runAsync: (source, ...params) => runStatement(() => handle.runAsync(source, ...params)),
    getFirstAsync: <T = unknown>(source: string, ...params: DatabaseBindValue[]) =>
      runStatement(() => handle.getFirstAsync<T>(source, ...params)),
    getAllAsync: <T = unknown>(source: string, ...params: DatabaseBindValue[]) =>
      runStatement(() => handle.getAllAsync<T>(source, ...params)),
    withTransactionAsync: task => runExclusiveDb(() => handle.withTransactionAsync(task)),
  };
}
