/**
 * @file Vitest configuration for `@famiglio/cz-config`.
 */

import { defineProject } from 'vitest/config';

export default defineProject({
  test: {
    name: '@famiglio/cz-config',
    include: ['tests/**/*.test.ts'],
    restoreMocks: true,
    unstubEnvs: true,
  },
});
