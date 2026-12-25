/**
 * @file Recommended ESLint flat configuration combining every language config
 * shipped by the plugin.
 */

import type { Linter } from 'eslint';
import { defineConfig } from 'eslint/config';

import { baseBlocks } from './blocks/base-blocks.js';
import ignores from './ignores.js';
import prettier from './prettier.js';

/**
 * Recommended flat ESLint configuration.
 * Combines the JavaScript/TypeScript, JSON, `package.json`, Markdown, CSS, and
 * Shell rules, ignores `.gitignore` and the shared spellbook paths, and
 * applies Prettier last. For Next.js projects use `nextjs` instead.
 */
export const recommended: Linter.Config[] = defineConfig([
  ignores,
  baseBlocks,
  prettier,
]);

export default recommended;
