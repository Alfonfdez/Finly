import { sql } from 'drizzle-orm';

/**
 * Local SQLite "now" with milliseconds: `YYYY-MM-DD HH:MM:SS.SSS`.
 *
 * The app compares `updated_at` as a string to notice an external rewrite, so a
 * second-precision stamp would miss two writes landing in the same second.
 */
export const DB_NOW = sql`strftime('%Y-%m-%d %H:%M:%f', 'now', 'localtime')`;
