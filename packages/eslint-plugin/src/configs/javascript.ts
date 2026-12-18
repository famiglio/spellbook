/**
 * @file Comprehensive ESLint flat configuration for JavaScript, TypeScript, and
 * Node.js.
 */

import type { Linter } from 'eslint';
import { defineConfig } from 'eslint/config';

import { javascriptBlock } from './blocks/javascript.js';
import ignores from './ignores.js';
import prettier from './prettier.js';

/**
 * Core flat ESLint configuration for JavaScript and TypeScript codebases.
 * Includes ESLint, `typescript-eslint`, `unicorn`, `jsdoc`, and
 * `simple-import-sort` rules, shared ignores, and Prettier.
 */
export const javascript: Linter.Config[] = defineConfig([
  ignores,
  javascriptBlock,
  prettier,
]);

/**
 * Backwards-compatible alias for {@link javascript}.
 */
export const configJavascript: Linter.Config[] = javascript;

export default javascript;
