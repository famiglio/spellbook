/**
 * @file Internal ESLint flat config block for JSON, JSONC, and JSON5 rules
 * using `@eslint/json` (without global ignores or Prettier).
 */

import type { Linter } from 'eslint';
import { defineConfig } from 'eslint/config';
import jsonPlugin from '@eslint/json';

/**
 * Core JSON, JSONC, and JSON5 lint rules without global ignores or Prettier.
 */
export const jsonBlock: Linter.Config[] = defineConfig([
  // Plain JSON, which allows no comments. tsconfig and VS Code files are
  // left to the JSONC block below.
  {
    name: 'famiglio/json',
    files: ['**/*.json'],
    ignores: ['**/tsconfig*.json', '**/.vscode/*.json'],
    plugins: { json: jsonPlugin },
    language: 'json/json',
    extends: ['json/recommended'],
  },
  // JSON with comments, which TypeScript and VS Code accept in their
  // config files.
  {
    name: 'famiglio/jsonc',
    files: ['**/*.jsonc', '**/tsconfig*.json', '**/.vscode/*.json'],
    plugins: { json: jsonPlugin },
    language: 'json/jsonc',
    languageOptions: {
      allowTrailingCommas: true,
    },
    extends: ['json/recommended'],
  },
  // JSON5, which also allows trailing commas, single quotes and unquoted keys.
  {
    name: 'famiglio/json5',
    files: ['**/*.json5'],
    plugins: { json: jsonPlugin },
    language: 'json/json5',
    extends: ['json/recommended'],
  },
]);
