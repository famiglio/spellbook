/**
 * @file Vitest configuration for `@famiglio/sbx`.
 */

import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    name: '@famiglio/sbx',
    include: ['tests/**/*.test.ts'],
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
