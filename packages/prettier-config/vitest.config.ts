/**
 * @file Vitest configuration for `@famiglio/prettier-config`.
 * @see {@link https://vitest.dev/config/ | Vitest config documentation}
 */

import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    name: '@famiglio/prettier-config',
    include: ['scripts/**/*.test.ts', 'tests/**/*.test.ts'],
    // The tests load the real tool, which can take more than the default of 5
    // seconds on a slow computer, such as a busy GitHub runner.
    testTimeout: 30_000,
    restoreMocks: true,
    unstubEnvs: true,
    coverage: {
      provider: 'v8',
      include: ['src/**/*.ts'],
      reporter: ['text', 'html', 'lcov'],
      reportsDirectory: 'coverage',
    },
  },
});
