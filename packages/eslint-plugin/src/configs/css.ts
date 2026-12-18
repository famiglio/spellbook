/**
 * @file ESLint flat configuration for CSS files using `@eslint/css`.
 */

import type { Linter } from 'eslint';
import { defineConfig } from 'eslint/config';

import { cssBlock } from './blocks/css.js';
import ignores from './ignores.js';
import prettier from './prettier.js';

/**
 * CSS flat ESLint configuration.
 * Lints `.css` files with the `@eslint/css` recommended rules and formats
 * them through Prettier.
 */
export const css: Linter.Config[] = defineConfig([ignores, cssBlock, prettier]);

export default css;
