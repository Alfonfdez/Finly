/**
 * Serializes every reconciliation and rule-state write: the app start, foreground
 * and midnight timers can fire together with a rule edit, and the web engine cannot
 * nest transactions. Each entry point queues behind the previous one.
 */
let materializationQueue: Promise<unknown> = Promise.resolve();

export function runExclusiveRecurring<T>(task: () => Promise<T>): Promise<T> {
  const run = materializationQueue.then(task, task);
  materializationQueue = run.then(() => undefined, () => undefined);
  return run;
}
