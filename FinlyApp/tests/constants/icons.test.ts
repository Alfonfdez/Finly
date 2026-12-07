import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { ICONS } from '../../src/constants/icons';

// vitest runs with cwd = FinlyApp/; the glyph map lives in the installed package.
const GLYPH_MAP_PATH = path.resolve(
  process.cwd(),
  'node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/glyphmaps/Ionicons.json',
);
const GLYPHS = new Set(Object.keys(JSON.parse(readFileSync(GLYPH_MAP_PATH, 'utf8')) as Record<string, number>));

describe('ICONS', () => {
  it('maps every token to a real Ionicons glyph', () => {
    const invalid = Object.entries(ICONS).filter(([, glyph]) => !GLYPHS.has(glyph));
    expect(invalid).toEqual([]);
  });

  it('keeps semantic keys in camelCase', () => {
    const invalid = Object.keys(ICONS).filter(key => !/^[a-z][A-Za-z0-9]*$/.test(key));
    expect(invalid).toEqual([]);
  });
});
