/**
 * @file Registry of the flat configurations exposed by the plugin.
 */

import type { Linter } from 'eslint';

import css from './css.js';
import ignores from './ignores.js';
import javascript from './javascript.js';
import json from './json.js';
import markdown from './markdown.js';
import nextjs from './nextjs.js';
import packageJson from './package-json.js';
import prettier from './prettier.js';
import { recommended } from './recommended.js';
import shellBash from './shell-bash.js';

/**
 * Names of the flat configurations exposed by the plugin.
 */
export type ESLintConfig =
  | 'recommended'
  | 'nextjs'
  | 'javascript'
  | 'json'
  | 'package-json'
  | 'markdown'
  | 'css'
  | 'shell-bash'
  | 'ignores'
  | 'prettier';

/**
 * Dictionary mapping all supported configuration names to their respective flat configurations.
 */
export const configs: Record<ESLintConfig, Linter.Config[]> = {
  recommended,
  nextjs,

  javascript,
  json,
  'package-json': packageJson,
  markdown,
  css,
  'shell-bash': shellBash,

  ignores,
  prettier,
};

export { recommended as configRecommended } from './recommended.js';
