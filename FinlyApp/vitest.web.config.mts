import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    name: 'web',
    environment: 'happy-dom',
    pool: 'forks',
    testTimeout: 20000,
    hookTimeout: 30000,
    include: ['tests/utils/**/*.web.test.{ts,tsx}'],
  },
});
