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

const COLOR_FILES = new Set([
  'src/constants/themes.ts',
  'src/constants/colors.ts',
  'src/constants/flagColors.ts',
  'src/components/componentStyles.ts',
]);

describe('visual tokens', () => {
  it('has no raw numeric corner radius in the UI', () => {
    expect(offenders(/borderRadius:\s*\d+(?=\s*[,};])/)).toEqual([]);
  });

  it('has no raw numeric roundedRadius prop in the UI', () => {
    expect(offenders(/roundedRadius=\{\s*\d+\s*\}/)).toEqual([]);
  });

  it('has no raw numeric opacity in the UI', () => {
    expect(offenders(/(?<![A-Za-z])opacity:\s*0?\.\d+/)).toEqual([]);
  });

  it('has no raw numeric border width in the UI', () => {
    expect(offenders(/border(?:Top|Bottom|Left|Right)?Width\s*:[^,\n}]*\d/)).toEqual([]);
  });

  it('has no raw numeric hitSlop in the UI', () => {
    expect(offenders(/hitSlop=\{\s*\d+|hitSlop=\{\s*(?:top|bottom|left|right|horizontal|vertical)\s*:\s*\d+/)).toEqual([]);
  });

  it('has no raw colour literal outside the palettes, tokens and seed data', () => {
    const allowed = (relative: string) => COLOR_FILES.has(relative) || relative.startsWith('src/database/');
    expect(offenders(/#[0-9A-Fa-f]{3,8}\b|rgba\(/, allowed)).toEqual([]);
  });
});
