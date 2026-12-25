/**
 * @file The blocks that every full configuration has.
 */

import type { Linter } from 'eslint';
import { defineConfig } from 'eslint/config';

import { cssBlock } from './css.js';
import { javascriptBlock } from './javascript.js';
import { jsonBlock } from './json.js';
import { markdownBlock } from './markdown.js';
import { packageJsonBlock } from './package-json.js';
import { shellBashBlock } from './shell-bash.js';

/**
 * Combined base language blocks shared by `recommended` and `nextjs`.
 */
export const baseBlocks: Linter.Config[] = defineConfig([
  javascriptBlock,
  jsonBlock,
  packageJsonBlock,
  markdownBlock,
  cssBlock,
  shellBashBlock,
]);
