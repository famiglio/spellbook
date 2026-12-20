/**
 * @file Scopes constants and scope enumeration generator for commitlint and
 * czg.
 */

import {
  type DiscoverWorkspaceScopesOptions,
  listWorkspacePackages,
} from './discover-workspace-scopes.js';
import { getScopeDescription } from './get-workspace-scopes-description.js';

/**
 * Commit scopes that are always allowed, whatever the workspace contains.
 */
export const STATIC_SCOPES: readonly string[] = ['release'];

/**
 * Options accepted by {@link createWorkspaceScopes}.
 */
export interface CreateWorkspaceScopesOptions extends DiscoverWorkspaceScopesOptions {
  /**
   * Scopes to allow next to {@link STATIC_SCOPES} and the workspace package
   * names, such as `docs` or `deps`.
   */
  readonly extraScopes?: readonly string[];
}

/**
 * Commit scopes of a workspace, as {@link createWorkspaceScopes} returns them.
 */
export interface WorkspaceScopes {
  /**
   * Every valid scope: the static scopes, the extra scopes and the workspace
   * package names, without duplicates.
   */
  readonly scopes: string[];
  /**
   * Each scope of {@link WorkspaceScopes.scopes} with its description, for
   * the commit prompts.
   */
  readonly scopesEnum: Record<string, { description: string }>;
  /**
   * Whether discovery found at least one workspace package. It is `false` in
   * a single-package repository, and when the package manager cannot run.
   */
  readonly hasWorkspaceScopes: boolean;
}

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
function discoverScopes(options: DiscoverWorkspaceScopesOptions): string[] {
  try {
    return listWorkspacePackages(options)
      .filter(({ isRoot }) => !isRoot)
      .map(({ name }) => name)
      .toSorted((a, b) => a.localeCompare(b));
  } catch {
    return [];
  }
}

/**
 * Computes the commit scopes of a workspace.
 *
 * @param options - Working directory, package manager and extra scopes.
 * @returns The scopes, their descriptions, and whether any workspace package
 * was found.
 * @example
 * ```ts
 * const { scopes, hasWorkspaceScopes } = createWorkspaceScopes({
 *   extraScopes: ['docs'],
 * });
 * ```
 */
export function createWorkspaceScopes(
  options: CreateWorkspaceScopesOptions = {},
): WorkspaceScopes {
  const { extraScopes = [], ...discoverOptions } = options;
  const discovered = discoverScopes(discoverOptions);
  const scopes = [
    ...new Set([...STATIC_SCOPES, ...extraScopes, ...discovered]),
  ];

  return {
    scopes,
    scopesEnum: Object.fromEntries(
      scopes.map((scope) => [
        scope,
        { description: getScopeDescription(scope, discoverOptions) },
      ]),
    ),
    hasWorkspaceScopes: discovered.length > 0,
  };
}

/**
 * Scopes of the workspace of the current working directory, computed once.
 */
const defaultScopes = createWorkspaceScopes();

/**
 * Array of all valid commit scopes: the static scopes followed by the
 * workspace package names.
 */
export const scopesArray: string[] = defaultScopes.scopes;

/**
 * Record of scopes mapped to their human-readable descriptions for the
 * commitlint prompt.
 */
export const scopesEnum: Record<string, { description: string }> =
  defaultScopes.scopesEnum;

/**
 * Whether the workspace of the current working directory has any package
 * besides the root. Commit configurations accept any scope when it is
 * `false`.
 */
export const hasWorkspaceScopes: boolean = defaultScopes.hasWorkspaceScopes;
