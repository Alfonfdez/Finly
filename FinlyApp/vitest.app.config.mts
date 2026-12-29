import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';
import { reactNative } from 'vitest-native';

const dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * Node 24 + Vite 8 (rolldown) worker threads can segfault under V8 GC in CI.
 * `vitest-native` defaults to `threads`, so pin `forks` (child processes);
 * `vitest-native` supports it since 0.9.0.
 */
const POOL = 'forks';

// The sql.js WASM database tests are heavy; the default 5s flakes when the
// whole suite runs in parallel on a loaded machine.
const TIMEOUTS = {
  testTimeout: 20000,
  hookTimeout: 30000,
};

export default defineConfig({
  plugins: [reactNative()],
  resolve: {
    alias: {
      '@expo/vector-icons': path.resolve(dirname, 'tests/mocks/expo-vector-icons.tsx'),
    },
  },
  test: {
    name: 'app',
    // RNTL renders through react-test-renderer, so Node is enough; only the
    // browser API tests in the web project need happy-dom.
    environment: 'node',
    pool: POOL,
    ...TIMEOUTS,
    setupFiles: ['./tests/component/helpers/configStub.ts'],
    include: [
      'tests/component/**/*.test.{ts,tsx}',
      'tests/context/**/*.test.{ts,tsx}',
      'tests/hooks/**/*.test.{ts,tsx}',
      'tests/navigation/**/*.test.{ts,tsx}',
      'tests/screens/**/*.test.{ts,tsx}',
    ],
  },
});
