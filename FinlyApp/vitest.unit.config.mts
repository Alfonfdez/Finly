import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      // Pure Node tests never render components; they only need Platform/Alert.
      'react-native': path.resolve(dirname, 'tests/mocks/react-native-node.ts'),
    },
  },
  test: {
    name: 'unit',
    environment: 'node',
    pool: 'forks',
    testTimeout: 20000,
    hookTimeout: 30000,
    include: [
      'tests/constants/**/*.test.{ts,tsx}',
      'tests/database/**/*.test.{ts,tsx}',
      'tests/i18n/**/*.test.{ts,tsx}',
      'tests/tooling/**/*.test.{ts,tsx}',
      'tests/utils/**/*.test.{ts,tsx}',
    ],
    exclude: ['tests/utils/**/*.web.test.{ts,tsx}'],
  },
});
