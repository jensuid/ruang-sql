import { defineConfig } from 'vitest/config';

/**
 * Default environment is `node` (sql.js, evaluator, pure modules).
 * UI tests opt into jsdom with a `// @vitest-environment jsdom` docblock.
 */
export default defineConfig({
  test: {
    environment: 'node',
    globals: true,
    include: ['src/**/*.test.ts', 'src/**/*.test.tsx', 'tests/unit/**/*.test.ts'],
    setupFiles: ['./tests/setup.ts'],
    testTimeout: 20000,
  },
});
