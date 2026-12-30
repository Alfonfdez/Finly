import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';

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

function offenders(pattern: RegExp, allowed: (relative: string) => boolean = () => false): string[] {
  const found: string[] = [];
  for (const file of files) {
    const relative = path.relative(APP_ROOT, file).replace(/\\/g, '/');
    if (allowed(relative)) continue;
    readFileSync(file, 'utf8').split('\n').forEach((line, index) => {
      const trimmed = line.trim();
      if (trimmed.startsWith('//') || trimmed.startsWith('*')) return;
      if (pattern.test(line)) found.push(`${relative}:${index + 1}: ${trimmed}`);
    });
  }
  return found;
}

const GEOMETRY_FILES = new Set([
  'src/constants/layout.ts',
  'src/constants/calendar.ts',
  'src/components/componentStyles.ts',
  'src/constants/typography.ts',
]);

describe('geometry and alpha tokens', () => {
  it('has no raw numeric width, height or min/max size in the UI (0 allowed)', () => {
    const pattern = /(?<![A-Za-z])(?:width|height|minWidth|minHeight|maxWidth|maxHeight)\s*:\s*(\d+(?:\.\d+)?)(?!\s*(?:px|%))/;
    const hits: string[] = [];
    for (const file of files) {
      const relative = path.relative(APP_ROOT, file).replace(/\\/g, '/');
      if (GEOMETRY_FILES.has(relative)) continue;
      readFileSync(file, 'utf8').split('\n').forEach((line, index) => {
        const trimmed = line.trim();
        if (trimmed.startsWith('//') || trimmed.startsWith('*')) return;
        const match = pattern.exec(line);
        if (match && Number(match[1]) !== 0) hits.push(`${relative}:${index + 1}: ${trimmed}`);
      });
    }
    expect(hits).toEqual([]);
  });

  it('has no raw nonzero numeric offset (top/right/bottom/left) in the UI', () => {
    const pattern = /(?<![A-Za-z])(?:top|right|bottom|left)\s*:\s*(-?\d+(?:\.\d+)?)(?!\s*(?:px|%))/;
    const hits: string[] = [];
    for (const file of files) {
      const relative = path.relative(APP_ROOT, file).replace(/\\/g, '/');
      if (GEOMETRY_FILES.has(relative)) continue;
      readFileSync(file, 'utf8').split('\n').forEach((line, index) => {
        const trimmed = line.trim();
        if (trimmed.startsWith('//') || trimmed.startsWith('*')) return;
        const match = pattern.exec(line);
        if (match && Number(match[1]) !== 0) hits.push(`${relative}:${index + 1}: ${trimmed}`);
      });
    }
    expect(hits).toEqual([]);
  });

  it('has no raw numeric size or iconSize props in the UI', () => {
    expect(offenders(/\b(?:size|iconSize)=\{\s*\d+\s*\}/)).toEqual([]);
  });

  it('has no raw numeric line height or letter spacing outside constants/typography.ts', () => {
    const allowed = (relative: string) => relative === 'src/constants/typography.ts';
    expect(offenders(/(?<![A-Za-z])lineHeight\s*:\s*\d/, allowed)).toEqual([]);
    expect(offenders(/(?<![A-Za-z])letterSpacing\s*:\s*[0-9.]+/, allowed)).toEqual([]);
  });

  it('has no raw numeric z-index outside constants/layout.ts', () => {
    expect(offenders(/(?<![A-Za-z])zIndex\s*:\s*\d/, (relative) => relative === 'src/constants/layout.ts')).toEqual([]);
  });

  it('uses alpha tokens for every withAlpha tint and alpha prop', () => {
    expect(offenders(/withAlpha\([^,\n]+,\s*-?\d/)).toEqual([]);
    expect(offenders(/(?:badgeAlpha|backgroundAlpha)\s*[=:]\s*\{?\s*\d+/)).toEqual([]);
  });
});
