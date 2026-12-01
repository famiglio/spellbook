/**
 * @file Recommended ESLint flat configuration combining every language config
 * shipped by the plugin.
 */

import type { Linter } from 'eslint';
import { defineConfig, globalIgnores } from 'eslint/config';
import prettierRecommended from 'eslint-plugin-prettier/recommended';
import vuoto from '@famiglio/eslint-plugin-vuoto';
import { ignores } from '@famiglio/shared-spells';

import css from './css.js';
import js from './javascript.js';
import json from './json.js';
import markdown from './markdown.js';
import shellBash from './shell-bash.js';

/**
 * Recommended flat ESLint configuration.
 * Combines the JavaScript/TypeScript, JSON, Markdown, CSS and Shell configs,
 * ignores the shared spellbook paths and applies Prettier last. For Next.js
 * projects use `nextjs` instead.
 */
export const recommended: Linter.Config[] = defineConfig([
  // Skip dependencies, build output and generated files, using the shared
  // list from @famiglio/shared-spells. An ignores-only object applies to the
  // whole project, wherever it sits in the array.
  globalIgnores([...ignores.all]),

  // One config per language. Each one also brings the ignores, vuoto and
  // Prettier so that it works on its own; ESLint merges the repeats.
  js,
  json,
  markdown,
  css,
  shellBash,

  // Report invisible and irregular Unicode whitespace, such as zero-width
  // spaces, non-breaking spaces and byte order marks.
  vuoto.configs.recommended,

  // Keep this at the end: it reports Prettier differences as lint errors and
  // turns off every earlier rule that would fight with Prettier.
  prettierRecommended,
]);

export default recommended;
