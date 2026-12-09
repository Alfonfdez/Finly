import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { ICONS } from '../../src/constants/icons';

// vitest runs with cwd = FinlyApp/ (see package.json scripts).
const APP_ROOT = process.env.FINLY_APP_ROOT ?? process.cwd();
const SRC_DIR = path.resolve(APP_ROOT, 'src');
const APP_ENTRY = path.resolve(APP_ROOT, 'App.tsx');
const TOKEN_FILE = path.resolve(SRC_DIR, 'constants', 'icons.ts');
const GLYPH_MAP_PATH = path.resolve(
  APP_ROOT,
  'node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/glyphmaps/Ionicons.json',
);

/** Files that legitimately hold glyph values: the registry, selectable catalogs and the DB seed. */
const ALLOWED = new Set([
  'constants/icons.ts',
  'constants/accountIcons.ts',
  'constants/categoryIcons.ts',
  'database/seedData.ts',
]);

const GLYPHS = new Set(Object.keys(JSON.parse(readFileSync(GLYPH_MAP_PATH, 'utf8')) as Record<string, number>));

// Any quoted glyph inside an <Ionicons> element (multi-line and ternaries included).
const IONICONS_BLOCK = /<Ionicons\b[\s\S]*?\/>/g;
// icon="x" / labelIcon="x" / icon: 'x' / const X_ICON = 'x'.
const ICON_LITERAL = /\b\w*[Ii]con\s*(?:=|:)\s*['"]([a-z0-9][a-z0-9-]*)['"]/g;
// emptyStateProps(searchActive, 'x', message) — the only positional icon helper.
const POSITIONAL_ICON = /emptyStateProps\([^)]*?['"]([a-z0-9][a-z0-9-]*)['"]/g;
const QUOTED = /['"]([a-z0-9][a-z0-9-]*)['"]/g;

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

function relative(file: string): string {
  return path.relative(SRC_DIR, file).split(path.sep).join('/');
}

/** True when the match sits on a comment line, so prose about a glyph does not fail the guard. */
function isComment(text: string, index: number): boolean {
  const start = text.lastIndexOf('\n', index - 1) + 1;
  const end = text.indexOf('\n', index);
  const line = text.slice(start, end === -1 ? text.length : end).trim();
  return line.startsWith('//') || line.startsWith('*');
}

function lineOf(text: string, index: number): number {
  return text.slice(0, index).split('\n').length;
}

function offenders(): string[] {
  const found: string[] = [];
  for (const file of files) {
    const name = relative(file);
    if (ALLOWED.has(name)) continue;
    const text = readFileSync(file, 'utf8');

    for (const block of text.matchAll(IONICONS_BLOCK)) {
      for (const quoted of block[0].matchAll(QUOTED)) {
        const glyph = quoted[1];
        const index = (block.index ?? 0) + (quoted.index ?? 0);
        if (GLYPHS.has(glyph) && !isComment(text, index)) {
          found.push(`${name}:${lineOf(text, index)} ${glyph}`);
        }
      }
    }

    for (const rule of [ICON_LITERAL, POSITIONAL_ICON]) {
      for (const match of text.matchAll(rule)) {
        const glyph = match[1];
        if (GLYPHS.has(glyph) && !isComment(text, match.index ?? 0)) {
          found.push(`${name}:${lineOf(text, match.index ?? 0)} ${glyph}`);
        }
      }
    }
  }
  return found;
}

describe('icon literals', () => {
  it('keeps raw glyph literals out of the UI', () => {
    expect(offenders()).toEqual([]);
  });

  it('uses every icon token outside its definition', () => {
    const usage = files
      .filter(file => file !== TOKEN_FILE)
      .map(file => readFileSync(file, 'utf8'))
      .join('\n');
    const unused = Object.keys(ICONS).filter(key => !new RegExp(`ICONS\\.${key}\\b`).test(usage));
    expect(unused).toEqual([]);
  });
});
