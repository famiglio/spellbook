/**
 * @file Vitest configuration for `@famiglio/drpx`.
 */

import { defineProject } from 'vitest/config';

export default defineProject({
  test: {
    name: '@famiglio/drpx',
    include: ['tests/**/*.test.ts'],
    restoreMocks: true,
    unstubEnvs: true,
  },
});
