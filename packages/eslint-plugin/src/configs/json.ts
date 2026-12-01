/**
 * @file ESLint flat configuration for JSON, JSONC and JSON5 files using
 * `@eslint/json`.
 */

import type { Linter } from 'eslint';
import { defineConfig, globalIgnores } from 'eslint/config';
import prettierRecommended from 'eslint-plugin-prettier/recommended';
import jsonPlugin from '@eslint/json';
import vuoto from '@famiglio/eslint-plugin-vuoto';
import { ignores } from '@famiglio/shared-spells';

/**
 * JSON flat ESLint configuration.
 * Applies the `@eslint/json` recommended rules with the right language per
 * file: `json/json` for `*.json`, `json/jsonc` for `*.jsonc`, `tsconfig*.json`
 * and `.vscode/*.json` (which allow comments), and `json/json5` for `*.json5`.
 */
export const json: Linter.Config[] = defineConfig([
  // Skip dependencies, build output and generated files, using the shared
  // list from @famiglio/shared-spells. An ignores-only object applies to the
  // whole project, wherever it sits in the array.
  globalIgnores([...ignores.all]),

  // Plain JSON, which allows no comments. tsconfig and VS Code files are
  // left to the JSONC block below.
  {
    files: ['**/*.json'],
    ignores: ['**/tsconfig*.json', '**/.vscode/*.json'],
    plugins: { json: jsonPlugin },
    language: 'json/json',
    extends: ['json/recommended'],
  },
  // JSON with comments, which TypeScript and VS Code accept in their
  // config files.
  {
    files: ['**/*.jsonc', '**/tsconfig*.json', '**/.vscode/*.json'],
    plugins: { json: jsonPlugin },
    language: 'json/jsonc',
    extends: ['json/recommended'],
  },
  // JSON5, which also allows trailing commas, single quotes and unquoted keys.
  {
    files: ['**/*.json5'],
    plugins: { json: jsonPlugin },
    language: 'json/json5',
    extends: ['json/recommended'],
  },

  // Report invisible and irregular Unicode whitespace, such as zero-width
  // spaces, non-breaking spaces and byte order marks.
  vuoto.configs.recommended,

  // Keep this at the end: it reports Prettier differences as lint errors and
  // turns off every earlier rule that would fight with Prettier.
  prettierRecommended,
]);

export default json;
