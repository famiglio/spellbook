/**
 * @file Prettier configuration for Svelte and SvelteKit projects.
 */

import type { Config } from 'prettier';

import { mergeConfigs } from '../merge/merge-configs.js';
import { svelteOverride } from '../overrides.js';
import { plugins } from '../plugins.js';
import { resolvePlugin } from '../resolve-plugin.js';
import { recommended } from './recommended.js';

/**
 * The recommended configuration with `prettier-plugin-svelte`, which formats
 * `.svelte` files. Install `prettier-plugin-svelte` next to this package.
 */
export const svelte: Config = mergeConfigs(recommended, {
  plugins: [resolvePlugin(plugins.svelte)],
  overrides: [svelteOverride],
});

export default svelte;
