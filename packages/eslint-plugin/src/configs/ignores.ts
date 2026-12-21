/**
 * @file Shared global ignore patterns and optional `.gitignore` integration for
 * ESLint flat configurations.
 */

import type { Linter } from 'eslint';

import { createIgnores } from './blocks/ignores.js';

/**
 * Global ignore flat ESLint configuration combining the project's `.gitignore`
 * (when present in the current working directory) and the shared ignore list
 * from `@famiglio/shared-spells`.
 */
export const ignores: Linter.Config[] = createIgnores();

export { createIgnores, type CreateIgnoresOptions } from './blocks/ignores.js';

export default ignores;
