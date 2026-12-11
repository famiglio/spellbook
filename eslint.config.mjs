/**
 * @file ESLint flat configuration for this project.
 * @see {@link https://eslint.org/docs/latest/use/configure/ | ESLint config documentation}
 */

import { defineConfig, globalIgnores } from 'eslint/config';
import jsonPlugin from '@eslint/json';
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
    // The VS Code templates of vscode-config and ide-config allow comments, as
    // in .vscode/.
    files: [
      '**/tsconfig*.json',
      'packages/vscode-config/{settings,extensions}.json',
      'packages/ide-config/vscode/{settings,extensions}.json',
      'skills/spellbook-vscode-config/assets/{settings,extensions}.json',
      'skills/spellbook-ide-config/assets/vscode/{settings,extensions}.json',
    ],
    plugins: { json: jsonPlugin },
    language: 'json/jsonc',
    languageOptions: {
      allowTrailingCommas: true,
    },
    extends: ['json/recommended'],
  },
]);
