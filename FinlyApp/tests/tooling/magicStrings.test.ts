import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { ROUTES, type RootStackParamList } from '../../src/constants/routes';

// vitest runs with cwd = FinlyApp/ (see package.json scripts).
const APP_ROOT = process.env.FINLY_APP_ROOT ?? process.cwd();
const SRC_DIR = path.resolve(APP_ROOT, 'src');
const APP_ENTRY = path.resolve(APP_ROOT, 'App.tsx');

function sourceFiles(dir: string): string[] {
  const files: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...sourceFiles(full));
    else if (/\.(ts|tsx)$/.test(entry.name)) files.push(full);
  }
  return files;
}

const files = [...sourceFiles(SRC_DIR), ...(existsSync(APP_ENTRY) ? [APP_ENTRY] : [])];
const ROUTE_NAMES = new Set<string>(Object.values(ROUTES));
const NAVIGATE_LITERAL = /\.navigate\(\s*['"]([A-Za-z0-9_]+)['"]/;
const NAME_LITERAL = /\bname\s*:\s*['"]([A-Za-z0-9_]+)['"]/;
const BADGE_KIND_LITERAL = /badgeShapeFor\([^)\n]*['"](?:account|category)['"]/;

function offenders(test: (line: string) => boolean): string[] {
  const found: string[] = [];
  for (const file of files) {
    readFileSync(file, 'utf8').split('\n').forEach((line, index) => {
      const trimmed = line.trim();
      if (trimmed.startsWith('//') || trimmed.startsWith('*')) return;
      if (test(line)) found.push(`${path.relative(APP_ROOT, file).replace(/\\/g, '/')}:${index + 1}: ${trimmed}`);
    });
  }
  return found;
}

describe('magic strings', () => {
  it('keeps stack route literals out of navigation calls and screen definitions', () => {
    const hits = offenders((line) => {
      const navigate = NAVIGATE_LITERAL.exec(line);
      if (navigate && ROUTE_NAMES.has(navigate[1])) return true;
      const name = NAME_LITERAL.exec(line);
      return !!name && ROUTE_NAMES.has(name[1]);
    });
    expect(hits).toEqual([]);
  });

  it('maps every stack route name in ROUTES without duplicates', () => {
    type MissingRouteName = Exclude<keyof RootStackParamList, (typeof ROUTES)[keyof typeof ROUTES]>;
    const allRoutesCovered: MissingRouteName extends never ? true : never = true;
    expect(allRoutesCovered).toBe(true);
    const values = Object.values(ROUTES);
    expect(new Set(values).size).toBe(values.length);
  });

  it('keeps badge kind literals out of badgeShapeFor calls', () => {
    expect(offenders((line) => BADGE_KIND_LITERAL.test(line))).toEqual([]);
  });
});
