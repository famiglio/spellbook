/**
 * @file ESLint flat configuration for `package.json` dependency checks using
 * `eslint-plugin-node-dependencies`.
 */

import type { Linter } from 'eslint';
import { defineConfig } from 'eslint/config';

import { packageJsonBlock } from './blocks/package-json.js';
import ignores from './ignores.js';
import prettier from './prettier.js';

/**
 * Standalone `package.json` flat ESLint configuration.
 * Lints `package.json` files with `eslint-plugin-node-dependencies` recommended
 * rules and formats them through Prettier.
 */
export const packageJson: Linter.Config[] = defineConfig([
  ignores,
  packageJsonBlock,
  prettier,
]);

export default packageJson;
