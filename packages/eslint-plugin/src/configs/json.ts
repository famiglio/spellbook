/**
 * @file ESLint flat configuration for JSON, JSONC and JSON5 files using
 * `@eslint/json`.
 */

import type { Linter } from 'eslint';
import { defineConfig } from 'eslint/config';

import { jsonBlock } from './blocks/json.js';
import ignores from './ignores.js';
import prettier from './prettier.js';

/**
 * JSON flat ESLint configuration.
 * Applies the `@eslint/json` recommended rules with the right language per
 * file: `json/json` for `*.json`, `json/jsonc` for `*.jsonc`, `tsconfig*.json`
 *, `.vscode/*.json`
 * and Dev Container files (which allow comments), and `json/json5` for `*.json5`.
 */
export const json: Linter.Config[] = defineConfig([
  ignores,
  jsonBlock,
  prettier,
]);

export default json;
