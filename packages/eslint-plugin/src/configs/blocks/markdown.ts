/**
 * @file Internal ESLint flat config block for Markdown rules using
 * `@eslint/markdown` (without global ignores or Prettier).
 */

import type { Linter } from 'eslint';
import { defineConfig } from 'eslint/config';
import markdownPlugin from '@eslint/markdown';

/**
 * Core Markdown lint rules without global ignores or Prettier.
 */
export const markdownBlock: Linter.Config[] = defineConfig([
  // Parse Markdown as GitHub Flavored Markdown, with YAML front matter, and
  // apply the recommended rules.
  {
    name: 'famiglio/markdown',
    files: ['**/*.md'],
    plugins: { markdown: markdownPlugin },
    language: 'markdown/gfm',
    languageOptions: { frontmatter: 'yaml' },
    extends: ['markdown/recommended'],
    rules: {
      // GitHub alerts, such as > [!WARNING], are not label references.
      'markdown/no-missing-label-refs': [
        'error',
        {
          allowLabels: ['!NOTE', '!TIP', '!IMPORTANT', '!WARNING', '!CAUTION'],
        },
      ],
    },
  },
]);
