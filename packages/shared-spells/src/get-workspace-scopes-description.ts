/**
 * @file Human-readable descriptions of commit scopes, read from the
 * `package.json` of the workspace packages, for the commitlint and czg
 * prompts.
 */

import { getScopeDescription } from './scopes/get-scope-description.js';
import type { DiscoverWorkspaceScopesOptions } from './workspace/workspace-package.js';

/**
 * Returns the descriptions of several commit scopes.
 *
 * @param scopes - Commit scopes to describe.
 * @param options - Working directory and optional package manager.
 * @returns A record mapping each scope to its description, in the order given.
 * @example
 * ```ts
 * getWorkspaceScopesDescription(['release', '@famiglio/eslint-plugin']);
 * // => {
 * //   release: 'Release a new version of one or more packages',
 * //   '@famiglio/eslint-plugin': 'A shareable ESLint plugin',
 * // }
 * ```
 */
export function getWorkspaceScopesDescription(
  scopes: readonly string[],
  options: DiscoverWorkspaceScopesOptions = {},
): Record<string, string> {
  return Object.fromEntries(
    scopes.map((scope) => [scope, getScopeDescription(scope, options)]),
  );
}

export {
  getScopeDescription as default,
  getScopeDescription,
  SCOPE_DESCRIPTIONS,
} from './scopes/get-scope-description.js';
