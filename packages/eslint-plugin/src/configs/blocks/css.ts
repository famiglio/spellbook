/**
 * @file Internal ESLint flat config block for CSS rules using `@eslint/css`
 * (without global ignores or Prettier).
 */

import type { Linter } from 'eslint';
import { defineConfig } from 'eslint/config';
import cssPlugin from '@eslint/css';

/**
 * Core CSS lint rules without global ignores or Prettier.
 */
export const cssBlock: Linter.Config[] = defineConfig([
  // Parse CSS with @eslint/css and apply its recommended rules.
  {
    name: 'famiglio/css',
    files: ['**/*.css'],
    plugins: { css: cssPlugin },
    language: 'css/css',
    extends: ['css/recommended'],
  },
]);
