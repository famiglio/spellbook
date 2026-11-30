/**
 * @file Vitest configuration for `@famiglio/shared-spells`.
 */

import { defineProject } from 'vitest/config';

export default defineProject({
  test: {
    name: '@famiglio/shared-spells',
    include: ['tests/**/*.test.ts'],
    restoreMocks: true,
    unstubEnvs: true,
  },
});
