/**
 * @file Commitlint rule definitions for enforcing conventional commits.
 */

import type { QualifiedRules } from '@commitlint/types';
import { COMMIT_TYPES } from '@famiglio/shared-spells/commit-types';
import {
  createWorkspaceScopes,
  type WorkspaceScopes,
} from '@famiglio/shared-spells/workspace-scopes';

/**
 * Builds the Commitlint rules for the scopes of a workspace.
 *
 * `scope-enum` allows only the given scopes. It is turned off when no
 * workspace package was found, as in a single-package repository or when the
 * package manager cannot run, so that any scope is accepted there.
 *
 * @param workspaceScopes - Scopes from `createWorkspaceScopes`.
 * @returns The Commitlint rules.
 */
export function createRules(
  workspaceScopes: Pick<WorkspaceScopes, 'scopes' | 'hasWorkspaceScopes'>,
): QualifiedRules {
  return {
    'type-enum': [2, 'always', [...COMMIT_TYPES]],
    // Only `,` separates scopes, the separator the czg prompt writes. The
    // default delimiters also split on `/` and `\`, which breaks scoped
    // package names such as `@famiglio/eslint-plugin` in a list of scopes.
    'scope-enum': workspaceScopes.hasWorkspaceScopes
      ? [2, 'always', { scopes: workspaceScopes.scopes, delimiters: [','] }]
      : [0],
    'subject-empty': [2, 'never'],
    'subject-full-stop': [2, 'never', '.'],
    'header-max-length': [2, 'always', 100],
    'body-max-line-length': [2, 'always', 100],
    'footer-max-line-length': [2, 'always', 100],
  };
}

/**
 * Standard commitlint rules configuration, for the workspace of the current
 * working directory.
 */
export const rules: QualifiedRules = createRules(createWorkspaceScopes());
