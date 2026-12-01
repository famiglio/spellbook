/**
 * @file ESLint flat configuration for CSS files using `@eslint/css`.
 */

import type { Linter } from 'eslint';
import { defineConfig, globalIgnores } from 'eslint/config';
import prettierRecommended from 'eslint-plugin-prettier/recommended';
import cssPlugin from '@eslint/css';
import vuoto from '@famiglio/eslint-plugin-vuoto';
import { ignores } from '@famiglio/shared-spells';

/**
 * CSS flat ESLint configuration.
 * Lints `.css` files with the `@eslint/css` recommended rules and formats
 * them through Prettier.
 */
export const css: Linter.Config[] = defineConfig([
  // Skip dependencies, build output and generated files, using the shared
  // list from @famiglio/shared-spells. An ignores-only object applies to the
  // whole project, wherever it sits in the array.
  globalIgnores([...ignores.all]),

  // Parse CSS with @eslint/css and apply its recommended rules.
  {
    files: ['**/*.css'],
    plugins: { css: cssPlugin },
    language: 'css/css',
    extends: ['css/recommended'],
  },

  // Report invisible and irregular Unicode whitespace, such as zero-width
  // spaces, non-breaking spaces and byte order marks.
  vuoto.configs.recommended,

  // Keep this at the end: it reports Prettier differences as lint errors and
  // turns off every earlier rule that would fight with Prettier.
  prettierRecommended,
]);

export default css;
