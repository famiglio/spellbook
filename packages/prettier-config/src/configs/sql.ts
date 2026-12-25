/**
 * @file Prettier configuration for projects with SQL files.
 */

import type { Config } from 'prettier';

import { mergeConfigs } from '../merge/merge-configs.js';
import { plugins } from '../plugins.js';
import { resolvePlugin } from '../resolve-plugin.js';
import { recommended } from './recommended.js';

/**
 * The recommended configuration with `prettier-plugin-sql`, which formats
 * `.sql` files. Install `prettier-plugin-sql` next to this package.
 */
export const sql: Config = mergeConfigs(recommended, {
  plugins: [resolvePlugin(plugins.sql)],
});

export default sql;
