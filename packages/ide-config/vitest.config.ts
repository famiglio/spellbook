/**
 * @file Vitest configuration for `@famiglio/ide-config`.
 * @see {@link https://vitest.dev/config/ | Vitest config documentation}
 */

import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    name: '@famiglio/ide-config',
    include: ['tests/**/*.test.ts'],
    restoreMocks: true,
    unstubEnvs: true,
  },
});
