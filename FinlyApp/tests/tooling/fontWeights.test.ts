import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { FONT_WEIGHTS } from '../../src/constants/fontWeights';

// vitest runs with cwd = FinlyApp/ (see package.json scripts).
const APP_ROOT = process.env.FINLY_APP_ROOT ?? process.cwd();
const SRC_DIR = path.resolve(APP_ROOT, 'src');
const APP_ENTRY = path.resolve(APP_ROOT, 'App.tsx');
const TOKEN_FILE = path.join(SRC_DIR, 'constants', 'fontWeights.ts');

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
const RAW_WEIGHT = /fontWeight:\s*(?:'[1-9]00'|"[1-9]00"|\d{3})\b/;

describe('font weight tokens', () => {
  it('keeps unique, ascending values and valid names', () => {
    const names = Object.keys(FONT_WEIGHTS);
    const values = Object.values(FONT_WEIGHTS);
    expect(new Set(values).size).toBe(values.length);
    expect([...values].sort((a, b) => Number(a) - Number(b))).toEqual(values);
    expect(names.every(name => /^[a-z][A-Za-z0-9]*$/.test(name))).toBe(true);
  });

  it('has no raw fontWeight value anywhere in the UI', () => {
    const offenders = files
      .filter(file => file !== TOKEN_FILE)
      .filter(file => RAW_WEIGHT.test(readFileSync(file, 'utf8')))
      .map(file => path.relative(APP_ROOT, file));
    expect(offenders).toEqual([]);
  });

  it('uses every token outside its definition', () => {
    const usage = files
      .filter(file => file !== TOKEN_FILE)
      .map(file => readFileSync(file, 'utf8'))
      .join('\n');
    const unused = Object.keys(FONT_WEIGHTS)
      .filter(name => !new RegExp(`FONT_WEIGHTS\\.${name}\\b`).test(usage));
    expect(unused).toEqual([]);
  });
});
