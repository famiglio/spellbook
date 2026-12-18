/**
 * @file Prettier flat ESLint configuration that reports formatting differences
 * as errors and disables conflicting lint rules.
 */

import type { Linter } from 'eslint';
import { defineConfig } from 'eslint/config';
import prettierRecommended from 'eslint-plugin-prettier/recommended';

/**
 * Prettier flat ESLint configuration.
 * Keep this last in a configuration array so it turns off every earlier rule
 * that conflicts with Prettier and reports formatting differences as errors.
 */
export const prettier: Linter.Config[] = defineConfig([
  {
    ...prettierRecommended,
    name: 'famiglio/prettier',
  },
]);

export default prettier;
