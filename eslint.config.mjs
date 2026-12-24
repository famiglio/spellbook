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

    // Locally installed AI Agents plugins
    '.agents/plugins/**',
  ]),

  famiglio.configs.recommended,

  {
    // Turborepo writes a block with its own title at the top of this file, and
    // writes it again when someone changes it.
    files: ['AGENTS.md'],
    rules: { 'markdown/no-multiple-h1': 'off' },
  },

  {
    // The VS Code templates of ide-config allow comments, as in .vscode/.
    files: [
      '**/tsconfig*.json',
      'packages/ide-config/assets/vscode/{settings,extensions}.json',
    ],
    plugins: { json: jsonPlugin },
    language: 'json/jsonc',
    languageOptions: {
      allowTrailingCommas: true,
    },
    extends: ['json/recommended'],
  },
]);
