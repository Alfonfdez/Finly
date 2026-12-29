export const CALENDAR_MIN_YEAR = 1900;
export const CALENDAR_MIN_DATE = new Date(CALENDAR_MIN_YEAR, 0, 1);
export const DAYS_PER_WEEK = 7;
export const MONTHS_PER_YEAR = 12;
export const YEARS_PER_PAGE = 12;
export const CALENDAR_GRID_CELLS = DAYS_PER_WEEK * 6;
export const DAY_WIDTH_PERCENT = `${100 / DAYS_PER_WEEK}%`;
/** Corner radius of the square day highlight inside a calendar cell. */
export const DAY_CELL_RADIUS = 20;
