/**
 * @file ESLint flat configuration for the spellbook monorepo.
 */

import { defineConfig, globalIgnores } from 'eslint/config';
import famiglio from '@famiglio/eslint-plugin';

export default defineConfig([
  globalIgnores([
    // Sample projects that tests compile; they follow each framework's own
    // conventions, such as `App.tsx`.
    'packages/typescript-config/tests/fixtures/**',
    // Copies of .vscode/ made by the vscode-config prepack script.
    'packages/vscode-config/{settings,extensions}.json',
    // Copies of the rede standards, replaced as they are when rede updates.
    'docs/standards/**',
  ]),

  famiglio.configs.recommended,
]);
