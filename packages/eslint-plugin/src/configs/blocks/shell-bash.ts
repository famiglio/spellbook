/**
 * @file Internal ESLint flat config block for shell scripts using
 * `@eslint/shell` (without global ignores or Prettier).
 */

import type { Linter } from 'eslint';
import { defineConfig } from 'eslint/config';
import shell from '@eslint/shell';

/**
 * Core Shell (Bash) lint rules without global ignores or Prettier.
 */
export const shellBashBlock: Linter.Config[] = defineConfig([
  // Parse shell scripts as Bash and apply the @eslint/shell recommended rules.
  {
    name: 'famiglio/shell-bash',
    files: ['**/*.{sh,bash}'],
    plugins: { shell },
    language: 'shell/bash',
    extends: ['shell/recommended'],
  },
]);
