/**
 * @file ESLint flat configuration for Markdown files using `@eslint/markdown`.
 */

import type { Linter } from 'eslint';
import { defineConfig, globalIgnores } from 'eslint/config';
import prettierRecommended from 'eslint-plugin-prettier/recommended';
import markdownPlugin from '@eslint/markdown';
import { ignores } from '@famiglio/shared-spells';

/**
 * Markdown flat ESLint configuration.
 * Lints `.md` files as GitHub Flavored Markdown with the
 * `@eslint/markdown` recommended rules and formats them through Prettier.
 */
export const markdown: Linter.Config[] = defineConfig([
  // Skip dependencies, build output and generated files, using the shared
  // list from @famiglio/shared-spells. An ignores-only object applies to the
  // whole project, wherever it sits in the array.
  globalIgnores([...ignores.all]),

  // Parse Markdown as GitHub Flavored Markdown, with YAML front matter, and
  // apply the recommended rules.
  {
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

  // Keep this at the end: it reports Prettier differences as lint errors and
  // turns off every earlier rule that would fight with Prettier.
  prettierRecommended,
]);

export default markdown;
