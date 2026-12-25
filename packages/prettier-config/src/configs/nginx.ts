/**
 * @file Prettier configuration for projects with nginx configuration files.
 */

import type { Config } from 'prettier';

import { mergeConfigs } from '../merge/merge-configs.js';
import { plugins } from '../plugins.js';
import { resolvePlugin } from '../resolve-plugin.js';
import { recommended } from './recommended.js';

/**
 * The recommended configuration with `prettier-plugin-nginx`, which formats
 * `nginx.conf` and `*.nginx` files. Install `prettier-plugin-nginx` next to
 * this package.
 */
export const nginx: Config = mergeConfigs(recommended, {
  plugins: [resolvePlugin(plugins.nginx)],
});

export default nginx;
