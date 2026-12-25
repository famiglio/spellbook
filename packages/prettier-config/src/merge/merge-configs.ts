/**
 * @file Combines several Prettier configurations into one.
 */

import type { Config } from 'prettier';

import type { OverrideEntry } from '../overrides.js';
import { isTailwindPlugin, type PluginEntry } from './is-tailwind-plugin.js';
import { unique } from './unique.js';

/**
 * Combines Prettier configurations, such as `astro` and `tailwind`.
 *
 * - Options: a later configuration wins.
 * - Plugins: all of them, each once, with `prettier-plugin-tailwindcss` last.
 * - Overrides: all of them, each once, in order.
 *
 * @example
 * ```ts
 * import { astro, mergeConfigs, tailwind } from '@famiglio/prettier-config';
 *
 * export default mergeConfigs(astro, tailwind, { printWidth: 100 });
 * ```
 * @param configs - Configurations, in order of priority from lowest to highest.
 * @returns The combined configuration.
 */
export function mergeConfigs(...configs: readonly Config[]): Config {
  const options: Config = {};
  const plugins: PluginEntry[] = [];
  const overrides: OverrideEntry[] = [];

  // 1. Collect everything. For the options, the last configuration wins.
  for (const config of configs) {
    const {
      plugins: configPlugins = [],
      overrides: configOverrides = [],
      ...rest
    } = config;
    Object.assign(options, rest);
    plugins.push(...configPlugins);
    overrides.push(...configOverrides);
  }

  // 2. Put the Tailwind CSS plugin last, because it wraps the others.
  const ordered = unique(plugins);
  const merged: Config = {
    ...options,
    plugins: [
      ...ordered.filter((plugin) => !isTailwindPlugin(plugin)),
      ...ordered.filter((plugin) => isTailwindPlugin(plugin)),
    ],
  };
  // 3. Leave out an empty list of overrides.
  const mergedOverrides = unique(overrides);
  if (mergedOverrides.length > 0) {
    merged.overrides = mergedOverrides;
  }
  return merged;
}
