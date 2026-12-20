/**
 * @file Combines several Prettier configurations into one.
 */

import type { Config } from 'prettier';

import type { OverrideEntry } from './overrides.js';
import { plugins as pluginNames } from './plugins.js';
import { resolvePlugin } from './resolve-plugin.js';

/**
 * A plugin entry of a Prettier configuration.
 */
type PluginEntry = NonNullable<Config['plugins']>[number];

/**
 * The Tailwind CSS plugin, as a package name and as the path that the
 * configurations use.
 */
const TAILWIND_PLUGINS: ReadonlySet<PluginEntry> = new Set([
  pluginNames.tailwindcss,
  resolvePlugin(pluginNames.tailwindcss),
]);

/**
 * Whether a plugin is the Tailwind CSS plugin, which must come after every
 * other plugin.
 * `prettier-plugin-tailwindcss` wraps the parsers of the plugins loaded before
 * it, such as Astro and Svelte, so it only works when it is last.
 *
 * @param plugin - A plugin entry.
 * @returns `true` for the Tailwind CSS plugin.
 */
function isTailwindPlugin(plugin: PluginEntry): boolean {
  return TAILWIND_PLUGINS.has(plugin);
}

/**
 * Removes repeated entries, keeping the first one. Entries are compared by
 * value, so two copies of the same override count as one.
 *
 * @param entries - Entries in order.
 * @returns The entries without repeats.
 */
function unique<T>(entries: readonly T[]): T[] {
  const seen = new Set<string>();
  return entries.filter((entry) => {
    const key = typeof entry === 'string' ? entry : JSON.stringify(entry);
    if (seen.has(key)) {
      return false;
    }
    seen.add(key);
    return true;
  });
}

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

  const ordered = unique(plugins);
  const merged: Config = {
    ...options,
    plugins: [
      ...ordered.filter((plugin) => !isTailwindPlugin(plugin)),
      ...ordered.filter((plugin) => isTailwindPlugin(plugin)),
    ],
  };
  const mergedOverrides = unique(overrides);
  if (mergedOverrides.length > 0) {
    merged.overrides = mergedOverrides;
  }
  return merged;
}
