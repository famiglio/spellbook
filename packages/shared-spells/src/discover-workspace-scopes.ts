/**
 * @file Lists the npm scopes of the packages of the current workspace. This is
 * also the public entry point of the workspace functions.
 */

import { listWorkspacePackages } from './workspace/list-workspace-packages.js';
import type { DiscoverWorkspaceScopesOptions } from './workspace/workspace-package.js';

/**
 * Returns the npm scopes (such as `@famiglio`) of the packages defined in
 * the current workspace.
 *
 * The packages come from {@link listWorkspacePackages}; unscoped packages are
 * skipped. If detection or the command fails, an empty list is returned
 * instead of throwing.
 *
 * @param options - Working directory and optional package manager.
 * @returns Unique scopes, sorted alphabetically, without the trailing `/`.
 * @example
 * ```ts
 * const scopes = discoverWorkspaceScopes();
 * // => ['@famiglio']
 * const groups = scopes.map((scope) => `^${scope}/`);
 * ```
 */
export function discoverWorkspaceScopes(
  options: DiscoverWorkspaceScopesOptions = {},
): string[] {
  const scopes = listWorkspacePackages(options)
    .map(({ name }) => name)
    .filter((name) => name.startsWith('@') && name.includes('/'))
    .map((name) => name.slice(0, name.indexOf('/')));

  return [...new Set(scopes)].toSorted((a, b) => a.localeCompare(b));
}

export default discoverWorkspaceScopes;

export { detectPackageManager } from './workspace/detect-package-manager.js';
export { listWorkspacePackages } from './workspace/list-workspace-packages.js';
export type {
  DiscoverWorkspaceScopesOptions,
  WorkspacePackage,
  WorkspacePackageManager,
} from './workspace/workspace-package.js';
