/**
 * @file Describes one commit scope for people.
 */

import { listWorkspacePackages } from '../workspace/list-workspace-packages.js';
import type { DiscoverWorkspaceScopesOptions } from '../workspace/workspace-package.js';
import { readPackageDescription } from './read-package-description.js';

/**
 * Descriptions of the commit scopes that do not match a workspace package.
 */
export const SCOPE_DESCRIPTIONS: Readonly<Record<string, string>> = {
  release: 'Release a new version of one or more packages',
};

/**
 * Returns a human-readable description of a commit scope.
 *
 * Scopes are resolved in this order:
 *
 * 1. Scopes listed in {@link SCOPE_DESCRIPTIONS}, such as `release`.
 * 2. Workspace package names, such as `@famiglio/eslint-plugin`: the
 * `description` of the package `package.json`, or a generic text when it has
 * none.
 * 3. npm scopes, such as `@famiglio`: a text naming the scope.
 * 4. Any other scope: a generic text naming the scope.
 *
 * The workspace packages come from `listWorkspacePackages`, which runs the
 * package manager once and caches the result. The function never throws.
 *
 * @param scope - Package name, npm scope or special scope such as `release`.
 * @param options - Working directory and optional package manager.
 * @returns Text shown next to the scope in the commit prompt.
 * @example
 * ```ts
 * getScopeDescription('@famiglio/eslint-plugin');
 * // => 'A shareable ESLint plugin'
 * getScopeDescription('release');
 * // => 'Release a new version of one or more packages'
 * ```
 */
export function getScopeDescription(
  scope: string,
  options: DiscoverWorkspaceScopesOptions = {},
): string {
  const known = SCOPE_DESCRIPTIONS[scope];
  if (known) return known;

  const workspacePackage = listWorkspacePackages(options).find(
    ({ name }) => name === scope,
  );
  if (workspacePackage) {
    return (
      readPackageDescription(workspacePackage.dir) ??
      `Changes to the \`${scope}\` package`
    );
  }

  if (scope.startsWith('@') && !scope.includes('/')) {
    return `Changes to the packages of the \`${scope}\` scope`;
  }

  return `Changes to \`${scope}\``;
}
