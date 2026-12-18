/**
 * @file Internal ESLint flat config block for `package.json` dependency checks
 * using `eslint-plugin-node-dependencies` (without global ignores or Prettier).
 */

import type { Linter } from 'eslint';
import { defineConfig } from 'eslint/config';
import nodeDependencies from 'eslint-plugin-node-dependencies';

/**
 * Core `package.json` dependency lint rules without global ignores or Prettier.
 */
export const packageJsonBlock: Linter.Config[] = defineConfig([
  // Check package.json dependencies for valid semver, duplicates, and Node.js
  // engine compatibility. Works standalone (via jsonc-eslint-parser) and
  // alongside @eslint/json (via eslint-json-compat-utils).
  {
    name: 'famiglio/package-json',
    files: ['**/package.json'],
    extends: [nodeDependencies.configs['flat/recommended']],
  },
]);
