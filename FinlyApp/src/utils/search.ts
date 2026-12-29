/**
 * Case- and accent-insensitive form used by every search box. `NFD` splits an
 * accented letter into its base plus a combining mark, which is stripped here;
 * the ligatures that do not decompose are mapped explicitly (German `ß`, French
 * `œ`/`æ`).
 */
export function normalizeSearchText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ß/g, 'ss')
    .replace(/æ/g, 'ae')
    .replace(/œ/g, 'oe')
    .replace(/ø/g, 'o');
}

export function searchTerms(query: string): string[] {
  return query.trim().split(/\s+/).filter(Boolean).map(normalizeSearchText);
}

export function matchesAllTerms(query: string, ...haystacks: string[]): boolean {
  const terms = searchTerms(query);
  if (terms.length === 0) return true;
  const normalized = haystacks.map(normalizeSearchText);
  return terms.every(term => normalized.some(haystack => haystack.includes(term)));
}

/** Escapes `%`, `_` and `\` for a SQL `LIKE ... ESCAPE '\'` pattern. */
export function escapeLikePattern(term: string): string {
  return term.replace(/\\/g, '\\\\').replace(/%/g, '\\%').replace(/_/g, '\\_');
}
