/**
 * @file Tests for the commit scopes computed for the spellbook workspace.
 */

import { readFileSync } from 'node:fs';

import { afterEach, describe, expect, it } from 'vitest';

import {
  createWorkspaceScopes,
  hasWorkspaceScopes,
  scopesArray,
  scopesEnum,
  STATIC_SCOPES,
} from '../src/workspace-scopes.js';
import { BUN_WORKSPACE, createWorkspace, removeWorkspaces } from './helpers.js';

afterEach(() => {
  removeWorkspaces();
});

/**
 * Parsed `package.json` of `@famiglio/shared-spells`.
 */
const manifest = JSON.parse(
  readFileSync(new URL('../package.json', import.meta.url), 'utf8'),
) as { name: string; description: string };

describe('@famiglio/shared-spells (workspace-scopes)', () => {
  it('starts with the static scopes', () => {
    expect(scopesArray.slice(0, STATIC_SCOPES.length)).toEqual([
      ...STATIC_SCOPES,
    ]);
  });

  it('lists the workspace packages, without the root package', () => {
    expect(scopesArray).toContain(manifest.name);
    expect(scopesArray).toContain('@famiglio/eslint-plugin');
    expect(scopesArray).not.toContain('spellbook');
  });

  it('has no duplicate scopes', () => {
    expect(new Set(scopesArray).size).toBe(scopesArray.length);
  });

  it('describes every scope with the package description', () => {
    expect(Object.keys(scopesEnum)).toEqual(scopesArray);
    expect(scopesEnum[manifest.name]?.description).toBe(manifest.description);
  });

  it('finds the packages of this repository', () => {
    expect(hasWorkspaceScopes).toBe(true);
  });
});

describe('@famiglio/shared-spells (createWorkspaceScopes)', () => {
  it('lists the static scopes and the packages of a workspace', () => {
    const root = createWorkspace(BUN_WORKSPACE);

    expect(createWorkspaceScopes({ cwd: root })).toEqual({
      scopes: ['release', '@acme/api', '@acme/ui', 'tool'],
      scopesEnum: {
        release: {
          description: 'Release a new version of one or more packages',
        },
        '@acme/api': { description: 'Changes to the `@acme/api` package' },
        '@acme/ui': { description: 'Shared UI components' },
        tool: { description: 'Changes to the `tool` package' },
      },
      hasWorkspaceScopes: true,
    });
  });

  it('puts the extra scopes after the static ones, without duplicates', () => {
    const root = createWorkspace(BUN_WORKSPACE);

    expect(
      createWorkspaceScopes({ cwd: root, extraScopes: ['docs', 'tool'] })
        .scopes,
    ).toEqual(['release', 'docs', 'tool', '@acme/api', '@acme/ui']);
  });

  it('says when a single-package repository has no workspace scopes', () => {
    const root = createWorkspace({
      'package.json': { name: 'app' },
      'bun.lock': '',
    });
    const workspaceScopes = createWorkspaceScopes({
      cwd: root,
      extraScopes: ['docs'],
    });

    expect(workspaceScopes.scopes).toEqual(['release', 'docs']);
    expect(workspaceScopes.hasWorkspaceScopes).toBe(false);
  });
});
