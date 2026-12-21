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
    restoreMocks: true,
    unstubEnvs: true,
  },
});
