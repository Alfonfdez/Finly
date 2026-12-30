export const MAX_VISIBLE_CATEGORIES = 7;
export const DEBOUNCE_MS = 300;
/** Delay before scrolling a focused field into view once the keyboard resize animates. */
export const KEYBOARD_REVEAL_DELAY_MS = 300;
/** Small drift buffer after midnight before refreshing the shared `today` date. */
export const MIDNIGHT_REFRESH_BUFFER_MS = 50;
export const MAX_PHOTOS = 3;
/** Longest side a saved photo is downscaled to (JPEG, PHOTO_QUALITY). */
export const MAX_PHOTO_DIMENSION = 1600;

/** Byte-size units and photo-library backup thresholds. */
export const BYTES_PER_KB = 1024;
export const BYTES_PER_MB = 1024 * 1024;
export const BYTES_PER_GB = 1024 * 1024 * 1024;
export const PERCENT_MAX = 100;
export const BACKUP_FILL_SLIVER_PERCENT = 1;
export const BACKUP_WARN_PERCENT = 80;
export const BACKUP_DANGER_PERCENT = 95;

/** Backup import guards (bytes, total rows, per-photo URI, config value). */
export const MAX_BACKUP_BYTES = 100 * 1024 * 1024;
export const MAX_BACKUP_ROWS = 250_000;
export const MAX_PHOTO_URI_LENGTH = 8 * 1024 * 1024;
export const MAX_CONFIG_VALUE_LENGTH = 100_000;

export const MAX_CATEGORY_NAME_LENGTH = 30;
export const MAX_ACCOUNT_NAME_LENGTH = 30;
export const MAX_TAG_NAME_LENGTH = 20;
export const MAX_CATEGORIES_PER_TYPE = 30;
export const MAX_TAGS = 100;
export const MAX_NOTE_LENGTH = 200;
export const MAX_COMMENT_LENGTH = 4096;
export const MIN_COMMENT_SUGGESTION_LENGTH = 2;
export const MAX_VISIBLE_TAGS = 3;
export const MAX_SUGGESTIONS = 5;
/** Rows fetched per "load more" page on the transaction lists. */
export const TRANSACTION_PAGE_SIZE = 50;
export const DECIMAL_PLACES = 2;

export const MAX_AMOUNT = 999999999.99;
export const MAX_AMOUNT_INTEGER_DIGITS = String(Math.trunc(MAX_AMOUNT)).length;

/** SQLite caps host parameters (~999 on older builds): large id lists must be chunked. */
export const MAX_SQL_PARAM_BATCH = 500;
/** Multi-row INSERTs spend one parameter per column, so they batch lower. */
export const MAX_SQL_INSERT_ROWS = 200;

export const REPEAT_MIN_INTERVAL = 1;
export const REPEAT_MAX_INTERVAL = 99;
/** Rule names use up to two lines in lists and wrap in the details view; 30 keeps
 *  them the same length as account/category names and readable where they appear. */
export const REPEAT_NAME_MAX_LENGTH = 30;
