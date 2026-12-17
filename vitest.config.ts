/**
 * @file Vitest configuration for repository scripts.
 * @see {@link https://vitest.dev/config/ | Vitest config documentation}
 */

import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['scripts/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      // Count every script, also the ones that no test imports.
      include: ['scripts/**/*.ts'],
      reporter: ['text'],
    },
  },
});
