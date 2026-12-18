/**
 * @file ESLint flat configuration for Markdown files using `@eslint/markdown`.
 */

import type { Linter } from 'eslint';
import { defineConfig } from 'eslint/config';

import { markdownBlock } from './blocks/markdown.js';
import ignores from './ignores.js';
import prettier from './prettier.js';

/**
 * Markdown flat ESLint configuration.
 * Lints `.md` files as GitHub Flavored Markdown with the
 * `@eslint/markdown` recommended rules and formats them through Prettier.
 */
export const markdown: Linter.Config[] = defineConfig([
  ignores,
  markdownBlock,
  prettier,
]);

export default markdown;
