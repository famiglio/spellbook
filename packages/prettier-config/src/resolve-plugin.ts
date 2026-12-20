/**
 * @file Resolves Prettier plugins from this package, so that they load with
 * every package manager.
 */

import { createRequire } from 'node:module';

/**
 * Resolves packages from this package, not from the project that uses the
 * configuration: with pnpm, that project cannot see our dependencies.
 */
const require = createRequire(import.meta.url);

/**
 * Returns the absolute path of a Prettier plugin, which Prettier loads
 * wherever the configuration file is.
 *
 * The dependencies of this package always resolve. An optional plugin
 * resolves when the project installed it, because pnpm, npm, Yarn and Bun
 * make a peer dependency visible to the package that asks for it. A plugin
 * that is not installed keeps its name, so Prettier reports it as missing.
 *
 * @param name - Package name of the plugin, such as `prettier-plugin-toml`.
 * @returns The absolute path of the plugin, or `name` when it is not
 * installed.
 */
export function resolvePlugin(name: string): string {
  try {
    return require.resolve(name);
  } catch {
    return name;
  }
}
