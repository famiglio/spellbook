/**
 * @file Vitest configuration for `@famiglio/typescript-config`.
 * @see {@link https://vitest.dev/config/ | Vitest config documentation}
 */

import { defineProject } from 'vitest/config';

export default defineProject({
  test: {
    name: '@famiglio/typescript-config',
    include: ['tests/**/*.test.ts'],
    // Fixture projects are compiled by tests/compile.test.ts, not run. An
    // interrupted run leaves scratch folders that link back to this package.
    exclude: ['tests/fixtures/**', 'tests/.tmp*/**'],
    // The tests load the real tool, which can take more than the default of 5
    // seconds on a slow computer, such as a busy GitHub runner.
    testTimeout: 30_000,
    restoreMocks: true,
    unstubEnvs: true,
  },
});
