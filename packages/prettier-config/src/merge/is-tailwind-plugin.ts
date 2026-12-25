/**
 * @file Recognizes the Tailwind CSS plugin.
 */

import type { Config } from 'prettier';

import { plugins as pluginNames } from '../plugins.js';
import { resolvePlugin } from '../resolve-plugin.js';

/**
 * A plugin entry of a Prettier configuration.
 */
export type PluginEntry = NonNullable<Config['plugins']>[number];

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
export function isTailwindPlugin(plugin: PluginEntry): boolean {
  return TAILWIND_PLUGINS.has(plugin);
}
