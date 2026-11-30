/**
 * @file Vitest configuration for `@famiglio/typescript-config`.
 */

import { defineProject } from 'vitest/config';

export default defineProject({
  test: {
    name: '@famiglio/typescript-config',
    include: ['tests/**/*.test.ts'],
    // Fixture projects are compiled by tests/compile.test.ts, not run.
    exclude: ['tests/fixtures/**'],
    restoreMocks: true,
    unstubEnvs: true,
  },
});
