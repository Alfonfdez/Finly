import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { FONT_SIZES } from '../../src/constants/fontSizes';

// vitest runs with cwd = FinlyApp/ (see package.json scripts).
const APP_ROOT = process.env.FINLY_APP_ROOT ?? process.cwd();
const SRC_DIR = path.resolve(APP_ROOT, 'src');

function sourceFiles(dir: string): string[] {
  const files: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...sourceFiles(full));
    else if (/\.(ts|tsx)$/.test(entry.name)) files.push(full);
  }
  return files;
}

const files = sourceFiles(SRC_DIR);

describe('font size tokens', () => {
  it('keeps unique, ascending values', () => {
    const names = Object.keys(FONT_SIZES);
    const values = Object.values(FONT_SIZES);
    expect(new Set(values).size).toBe(values.length);
    expect([...values].sort((a, b) => a - b)).toEqual(values);
    expect(names.every(name => /^[a-z][A-Za-z0-9]*$/.test(name))).toBe(true);
  });

  it('is not bypassed by raw fs(<number>) calls', () => {
    const raw = /fs\(\s*\d+\s*\)/;
    const offenders = files
      .filter(file => raw.test(readFileSync(file, 'utf8')))
      .map(file => path.relative(SRC_DIR, file));
    expect(offenders).toEqual([]);
  });

  it('has no raw numeric fontSize or typography-size props in the UI', () => {
    const rawFontSize = /(?<![A-Za-z])fontSize\s*:\s*\d/;
    const rawSizeProp = /\b(?:titleSize|subtitleSize)\s*=\s*\{\s*\d+\s*\}/;
    const offenders: string[] = [];
    for (const file of files) {
      readFileSync(file, 'utf8').split('\n').forEach((line, index) => {
        const trimmed = line.trim();
        if (trimmed.startsWith('//') || trimmed.startsWith('*')) return;
        if (rawFontSize.test(line) || rawSizeProp.test(line)) {
          offenders.push(`${path.relative(SRC_DIR, file)}:${index + 1}: ${trimmed}`);
        }
      });
    }
    expect(offenders).toEqual([]);
  });

  it('uses every token outside its definition', () => {
    const tokenFile = path.join(SRC_DIR, 'constants', 'fontSizes.ts');
    const usage = files
      .filter(file => file !== tokenFile)
      .map(file => readFileSync(file, 'utf8'))
      .join('\n');
    const unused = Object.keys(FONT_SIZES)
      .filter(name => !new RegExp(`FONT_SIZES\\.${name}\\b`).test(usage));
    expect(unused).toEqual([]);
  });
});
