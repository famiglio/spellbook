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
 * It does not check the format of shell scripts.
 */
export const prettier: Linter.Config[] = defineConfig([
  {
    ...prettierRecommended,
    name: 'famiglio/prettier',
  },
  // Prettier has no parser for shell scripts, and without a plugin for them
  // eslint-plugin-prettier reads them as JavaScript, so valid scripts fail.
  // @eslint/shell still lints them.
  {
    name: 'famiglio/prettier-shell',
    files: ['**/*.{sh,bash}'],
    rules: { 'prettier/prettier': 'off' },
  },
]);

export default prettier;
