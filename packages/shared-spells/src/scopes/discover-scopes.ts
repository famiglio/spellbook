/**
 * @file Finds the commit scopes that come from the packages.
 */

import { listWorkspacePackages } from '../workspace/list-workspace-packages.js';
import type { DiscoverWorkspaceScopesOptions } from '../workspace/workspace-package.js';

/**
 * Discovers the names of the workspace packages, excluding the root package,
 * without throwing.
 *
 * The default scopes are computed when this module is imported, so a failure
 * here (for example when no package manager is installed) must not crash
 * every tool that loads the commit configuration.
 *
 * @param options - Working directory and optional package manager.
 * @returns The sorted workspace package names, or an empty list.
 */
export function discoverScopes(
  options: DiscoverWorkspaceScopesOptions,
): string[] {
  try {
    return listWorkspacePackages(options)
      .filter(({ isRoot }) => !isRoot)
      .map(({ name }) => name)
      .toSorted((a, b) => a.localeCompare(b));
  } catch {
    return [];
  }
}
