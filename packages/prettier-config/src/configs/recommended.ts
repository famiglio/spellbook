/**
 * @file Recommended Prettier configuration preset for Spellbook.
 */

import type { Config } from 'prettier';

import { recommendedOverrides } from '../overrides.js';
import { recommendedPlugins } from '../plugins.js';
import { resolvePlugin } from '../resolve-plugin.js';
import { baseRules } from '../rules.js';

/**
 * Recommended Prettier configuration combining base rules and universal plugins.
 * The plugins are absolute paths, so they load without hoisting.
 */
export const recommended: Config = {
  ...baseRules,
  plugins: recommendedPlugins.map((plugin) => resolvePlugin(plugin)),
  overrides: [...recommendedOverrides],
} satisfies Config;

export default recommended;
