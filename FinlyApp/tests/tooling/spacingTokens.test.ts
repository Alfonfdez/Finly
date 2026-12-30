import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { SPACING } from '../../src/constants/spacing';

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
const GRID_VALUES: number[] = Object.values(SPACING);
const SPACING_PROP = /(?:padding|margin|gap|rowGap|columnGap)(?:Top|Bottom|Left|Right|Horizontal|Vertical|Start|End)?:\s*(-?\d+)/;

describe('spacing tokens', () => {
  it('keeps unique, ascending values', () => {
    const values = Object.values(SPACING);
    expect(new Set(values).size).toBe(values.length);
    expect([...values].sort((a, b) => a - b)).toEqual(values);
  });

  it('has no raw grid value on a spacing property anywhere in the UI', () => {
    const offenders: string[] = [];
    for (const file of files) {
      for (const line of readFileSync(file, 'utf8').split('\n')) {
        const trimmed = line.trim();
        if (trimmed.startsWith('//') || trimmed.startsWith('*')) continue;
        const match = SPACING_PROP.exec(line);
        if (match && GRID_VALUES.includes(Math.abs(Number(match[1])))) {
          offenders.push(`${path.relative(APP_ROOT, file)}: ${trimmed}`);
        }
      }
    }
    expect(offenders).toEqual([]);
  });

  it('uses every token outside its definition', () => {
    const usage = files.map(file => readFileSync(file, 'utf8')).join('\n');
    const unused = Object.keys(SPACING)
      .filter(name => !new RegExp(`SPACING\\.${name}\\b`).test(usage));
    expect(unused).toEqual([]);
  });
});
