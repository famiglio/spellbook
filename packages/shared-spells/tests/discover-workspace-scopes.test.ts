/**
 * @file Tests for the workspace package discovery.
 */

import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { afterEach, describe, expect, it } from 'vitest';

import {
  detectPackageManager,
  discoverWorkspaceScopes,
  listWorkspacePackages,
} from '../src/discover-workspace-scopes.js';
import { BUN_WORKSPACE, createWorkspace, removeWorkspaces } from './helpers.js';

/**
 * Root of the spellbook repository, a real pnpm workspace.
 */
const REPOSITORY_ROOT = fileURLToPath(new URL('../../..', import.meta.url));

/**
 * Returns the sorted package names of a list of workspace packages.
 *
 * @param packages - Workspace packages.
 * @returns The package names, sorted.
 */
function namesOf(packages: readonly { name: string }[]): string[] {
  return packages
    .map(({ name }) => name)
    .toSorted((a, b) => a.localeCompare(b));
}

afterEach(() => {
  removeWorkspaces();
});

describe('@famiglio/shared-spells (listWorkspacePackages)', () => {
  it('lists the Bun workspace packages from the `workspaces` globs', () => {
    const root = createWorkspace(BUN_WORKSPACE);

    const packages = listWorkspacePackages({ cwd: root });

    expect(namesOf(packages)).toEqual(['@acme/api', '@acme/ui', 'tool']);
    expect(packages.every(({ isRoot }) => !isRoot)).toBe(true);
    expect(packages.find(({ name }) => name === '@acme/ui')?.dir).toBe(
      path.join(root, 'packages/ui'),
    );
  });

  it('reads the `workspaces.packages` form of the Bun globs', () => {
    const root = createWorkspace({
      ...BUN_WORKSPACE,
      'package.json': {
        name: 'acme',
        workspaces: { packages: ['packages/*'] },
      },
    });

    expect(namesOf(listWorkspacePackages({ cwd: root }))).toEqual([
      '@acme/api',
      '@acme/ui',
      '@other/excluded',
      'tool',
    ]);
  });

  it('detects the package manager from the `packageManager` field', () => {
    const { 'bun.lock': _lockFile, ...files } = BUN_WORKSPACE;
    const root = createWorkspace({
      ...files,
      'package.json': {
        name: 'acme',
        packageManager: 'bun@1.2.0',
        workspaces: ['packages/*'],
      },
    });

    expect(namesOf(listWorkspacePackages({ cwd: root }))).toContain('@acme/ui');
  });

  it('finds the workspace root from a package folder', () => {
    const root = createWorkspace(BUN_WORKSPACE);

    const packages = listWorkspacePackages({
      cwd: path.join(root, 'packages/ui'),
    });

    expect(namesOf(packages)).toEqual(['@acme/api', '@acme/ui', 'tool']);
  });

  it('returns an empty list when there is no workspace', () => {
    const root = createWorkspace({ 'notes.txt': 'not a workspace' });

    expect(listWorkspacePackages({ cwd: root, packageManager: 'bun' })).toEqual(
      [],
    );
  });

  it('lists the packages of a pnpm workspace with pnpm', () => {
    const packages = listWorkspacePackages({ cwd: REPOSITORY_ROOT });

    expect(namesOf(packages)).toEqual(
      expect.arrayContaining([
        '@famiglio/eslint-plugin',
        '@famiglio/shared-spells',
        'spellbook',
      ]),
    );
    expect(packages.find(({ isRoot }) => isRoot)?.name).toBe('spellbook');
  });
});

describe('@famiglio/shared-spells (discoverWorkspaceScopes)', () => {
  it('returns the unique npm scopes of the workspace packages', () => {
    const root = createWorkspace(BUN_WORKSPACE);

    expect(discoverWorkspaceScopes({ cwd: root })).toEqual(['@acme']);
  });

  it('returns the scope of the spellbook packages', () => {
    expect(discoverWorkspaceScopes({ cwd: REPOSITORY_ROOT })).toEqual([
      '@famiglio',
    ]);
  });

  it('returns an empty list when there is no workspace', () => {
    const root = createWorkspace({ 'notes.txt': 'not a workspace' });

    expect(
      discoverWorkspaceScopes({ cwd: root, packageManager: 'bun' }),
    ).toEqual([]);
  });
});

describe('@famiglio/shared-spells (detectPackageManager)', () => {
  it('detects the package manager from a lock file', () => {
    const root = createWorkspace({ 'package.json': {}, 'yarn.lock': '' });

    expect(detectPackageManager(root)).toEqual({ manager: 'yarn', root });
  });

  it('prefers the `packageManager` field to the lock files', () => {
    const root = createWorkspace({
      'package.json': { packageManager: 'bun@1.2.0' },
      'package-lock.json': '{}',
    });

    expect(detectPackageManager(root)).toEqual({ manager: 'bun', root });
  });

  it('looks in the parent folders', () => {
    const root = createWorkspace({
      'package.json': {},
      'pnpm-lock.yaml': '',
      'packages/app/package.json': {},
    });

    expect(detectPackageManager(path.join(root, 'packages/app'))).toEqual({
      manager: 'pnpm',
      root,
    });
  });
});
