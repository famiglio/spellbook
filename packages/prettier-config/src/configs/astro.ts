/**
 * @file Prettier configuration for Astro projects.
 */

import type { Config } from 'prettier';

import { mergeConfigs } from '../merge/merge-configs.js';
import { astroOverride } from '../overrides.js';
import { plugins } from '../plugins.js';
import { resolvePlugin } from '../resolve-plugin.js';
import { recommended } from './recommended.js';

/**
 * The recommended configuration with `prettier-plugin-astro`, which formats
 * `.astro` files. Install `prettier-plugin-astro` next to this package.
 */
export const astro: Config = mergeConfigs(recommended, {
  plugins: [resolvePlugin(plugins.astro)],
  overrides: [astroOverride],
});

export default astro;
