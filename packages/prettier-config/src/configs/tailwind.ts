/**
 * @file Prettier configuration for projects that use Tailwind CSS.
 */

import type { Config } from 'prettier';

import { mergeConfigs } from '../merge/merge-configs.js';
import { plugins } from '../plugins.js';
import { resolvePlugin } from '../resolve-plugin.js';
import { recommended } from './recommended.js';

/**
 * The recommended configuration with `prettier-plugin-tailwindcss`, which sorts
 * Tailwind CSS classes. Install `prettier-plugin-tailwindcss` next to this
 * package. To combine it with another configuration, use {@link mergeConfigs},
 * which keeps this plugin last.
 */
export const tailwind: Config = mergeConfigs(recommended, {
  plugins: [resolvePlugin(plugins.tailwindcss)],
});

export default tailwind;
