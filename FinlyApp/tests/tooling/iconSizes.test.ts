import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { ICON_SIZES } from '../../src/constants/icons';

// vitest runs with cwd = FinlyApp/ (see package.json scripts).
const APP_ROOT = process.env.FINLY_APP_ROOT ?? process.cwd();
const SRC_DIR = path.resolve(APP_ROOT, 'src');
const TOKEN_FILE = path.resolve(SRC_DIR, 'constants', 'icons.ts');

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

// Icon-component blocks; `[\s\S]` covers the multi-line JSX form.
const IONICONS_BLOCK = /<Ionicons\b[\s\S]*?\/>/g;
const DATE_ICON_BLOCK = /<DateIcon\b[\s\S]*?\/>/g;
const NUMERIC_SIZE = /\bsize=\{(\d+)\}/;
const ICON_SIZE_PROP = /\b(?:iconSize|badgeIconSize)=\{(\d+)\}/g;
// A local alias would bypass the tokens: `const PERIOD_ARROW_SIZE = 22`.
const SIZE_CONSTANT = /\b\w*(?:ICON|ARROW)_SIZE\s*=\s*\d+/;

function relative(file: string): string {
  return path.relative(SRC_DIR, file).split(path.sep).join('/');
}

function lineOf(text: string, index: number): number {
  return text.slice(0, index).split('\n').length;
}

describe('icon sizes', () => {
  it('keeps unique, ascending values', () => {
    const values = Object.values(ICON_SIZES);
    expect(new Set(values).size).toBe(values.length);
    expect([...values].sort((a, b) => a - b)).toEqual(values);
  });

  it('keeps raw icon sizes out of the UI', () => {
    const found: string[] = [];
    for (const file of files) {
      if (file === TOKEN_FILE) continue;
      const name = relative(file);
      const text = readFileSync(file, 'utf8');

      for (const block of text.matchAll(IONICONS_BLOCK)) {
        const match = NUMERIC_SIZE.exec(block[0]);
        if (match) {
          const index = (block.index ?? 0) + (match.index ?? 0);
          found.push(`${name}:${lineOf(text, index)} size={${match[1]}}`);
        }
      }
      for (const block of text.matchAll(DATE_ICON_BLOCK)) {
        const match = NUMERIC_SIZE.exec(block[0]);
        if (match) {
          const index = (block.index ?? 0) + (match.index ?? 0);
          found.push(`${name}:${lineOf(text, index)} size={${match[1]}}`);
        }
      }
      for (const match of text.matchAll(ICON_SIZE_PROP)) {
        found.push(`${name}:${lineOf(text, match.index ?? 0)} ${match[0]}`);
      }
      if (SIZE_CONSTANT.test(text)) {
        const index = text.search(SIZE_CONSTANT);
        found.push(`${name}:${lineOf(text, index)} ${SIZE_CONSTANT.exec(text)?.[0]}`);
      }
    }
    expect(found).toEqual([]);
  });

  it('uses every token outside its definition', () => {
    const usage = files
      .filter(file => file !== TOKEN_FILE)
      .map(file => readFileSync(file, 'utf8'))
      .join('\n');
    const unused = Object.keys(ICON_SIZES).filter(key => !new RegExp(`ICON_SIZES\\.${key}\\b`).test(usage));
    expect(unused).toEqual([]);
  });
});
