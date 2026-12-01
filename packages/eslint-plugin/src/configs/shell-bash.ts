/**
 * @file ESLint flat configuration for shell scripts using `@eslint/shell`.
 */

import type { ESLint, Linter } from 'eslint';
import { defineConfig, globalIgnores } from 'eslint/config';
import prettierRecommended from 'eslint-plugin-prettier/recommended';
import shell from '@eslint/shell';
import vuoto from '@famiglio/eslint-plugin-vuoto';
import { ignores } from '@famiglio/shared-spells';

/**
 * Shell (Bash) flat ESLint configuration.
 * Lints `.sh` and `.bash` files with the `@eslint/shell` recommended
 * rules and formats them through Prettier.
 */
export const shellBash: Linter.Config[] = defineConfig([
  // Skip dependencies, build output and generated files, using the shared
  // list from @famiglio/shared-spells. An ignores-only object applies to the
  // whole project, wherever it sits in the array.
  globalIgnores([...ignores.all]),

  // Parse shell scripts as Bash and apply the @eslint/shell recommended rules.
  {
    files: ['**/*.sh', '**/*.bash'],
    // The @eslint/shell types do not match ESLint.Plugin yet.
    plugins: { shell: shell as unknown as ESLint.Plugin },
    language: 'shell/bash',
    extends: ['shell/recommended'],
  },

  // Report invisible and irregular Unicode whitespace, such as zero-width
  // spaces, non-breaking spaces and byte order marks.
  vuoto.configs.recommended,

  // Keep this at the end: it reports Prettier differences as lint errors and
  // turns off every earlier rule that would fight with Prettier.
  prettierRecommended,
]);

export default shellBash;
