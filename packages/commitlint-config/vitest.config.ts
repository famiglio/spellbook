/**
 * @file Vitest configuration for `@famiglio/commitlint-config`.
 */

import { defineProject } from 'vitest/config';

export default defineProject({
  test: {
    name: '@famiglio/commitlint-config',
    include: ['tests/**/*.test.ts'],
    restoreMocks: true,
    unstubEnvs: true,
  },
});
