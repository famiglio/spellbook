/**
 * @file Vitest configuration for `@famiglio/git-config`.
 * @see {@link https://vitest.dev/config/ | Vitest config documentation}
 */

import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    name: '@famiglio/git-config',
    include: ['tests/**/*.test.ts'],
    restoreMocks: true,
    unstubEnvs: true,
  },
});
