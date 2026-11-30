/**
 * @file Vitest configuration for `@famiglio/eslint-plugin-vuoto`.
 */

import { defineProject } from 'vitest/config';

export default defineProject({
  test: {
    name: '@famiglio/eslint-plugin-vuoto',
    include: ['tests/**/*.test.ts'],
    restoreMocks: true,
    unstubEnvs: true,
  },
});
