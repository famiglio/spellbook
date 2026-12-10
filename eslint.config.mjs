/**
 * @file ESLint flat configuration for this project.
 */

import { defineConfig, globalIgnores } from 'eslint/config';
import famiglio from '@famiglio/eslint-plugin';

export default defineConfig([
  globalIgnores([
    // Sample projects that tests compile; they follow each framework's own
    // conventions, such as `App.tsx`.
    'packages/typescript-config/tests/fixtures/**',

    // Famiglio's Rede Standards except *.local.md files
    'docs/standards/**/!(*.local).md',
  ]),

  famiglio.configs.recommended,
  {
    // The VS Code templates of vscode-config allow comments, as in .vscode/.
    files: ['packages/vscode-config/{settings,extensions}.json'],
    language: 'json/jsonc',
  },
]);
