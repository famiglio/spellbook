/**
 * @file ESLint flat configuration for shell scripts using `@eslint/shell`.
 */

import type { Linter } from 'eslint';
import { defineConfig } from 'eslint/config';

import { shellBashBlock } from './blocks/shell-bash.js';
import ignores from './ignores.js';
import prettier from './prettier.js';

/**
 * Shell (Bash) flat ESLint configuration.
 * Lints `.sh` and `.bash` files with the `@eslint/shell` recommended rules.
 * Prettier does not check their format through ESLint.
 */
export const shellBash: Linter.Config[] = defineConfig([
  ignores,
  shellBashBlock,
  prettier,
]);

export default shellBash;
