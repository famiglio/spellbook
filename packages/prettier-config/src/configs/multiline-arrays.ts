/**
 * @file Prettier configuration that keeps multiline arrays one item per line.
 */

import type { Config } from 'prettier';

import { mergeConfigs } from '../merge/merge-configs.js';
import { plugins } from '../plugins.js';
import { resolvePlugin } from '../resolve-plugin.js';
import { recommended } from './recommended.js';

/**
 * The recommended configuration with `prettier-plugin-multiline-arrays`. An
 * array that you write across several lines keeps one item per line, even when
 * it would fit on one line. Install `prettier-plugin-multiline-arrays` next to
 * this package.
 */
export const multilineArrays: Config = mergeConfigs(recommended, {
  plugins: [resolvePlugin(plugins.multilineArrays)],
});

export default multilineArrays;
