/**
 * @file Tests for the commit scope descriptions.
 */

import { afterEach, describe, expect, it } from 'vitest';

import {
  getScopeDescription,
  getWorkspaceScopesDescription,
  SCOPE_DESCRIPTIONS,
} from '../src/get-workspace-scopes-description.js';
import { BUN_WORKSPACE, createWorkspace, removeWorkspaces } from './helpers.js';

afterEach(() => {
  removeWorkspaces();
});

describe('@famiglio/shared-spells (getScopeDescription)', () => {
  it('describes the special scopes', () => {
    expect(getScopeDescription('release')).toBe(SCOPE_DESCRIPTIONS['release']);
  });

  it('uses the trimmed `description` of the package', () => {
    const cwd = createWorkspace(BUN_WORKSPACE);

    expect(getScopeDescription('@acme/ui', { cwd })).toBe(
      'Shared UI components',
    );
  });

  it('falls back to a generic text when the description is missing or empty', () => {
    const cwd = createWorkspace(BUN_WORKSPACE);

    expect(getScopeDescription('tool', { cwd })).toBe(
      'Changes to the `tool` package',
    );
    expect(getScopeDescription('@acme/api', { cwd })).toBe(
      'Changes to the `@acme/api` package',
    );
  });

  it('describes npm scopes and unknown scopes', () => {
    const cwd = createWorkspace(BUN_WORKSPACE);

    expect(getScopeDescription('@acme', { cwd })).toBe(
      'Changes to the packages of the `@acme` scope',
    );
    expect(getScopeDescription('docs', { cwd })).toBe('Changes to `docs`');
  });
});

describe('@famiglio/shared-spells (getWorkspaceScopesDescription)', () => {
  it('describes each scope, in the order given', () => {
    const cwd = createWorkspace(BUN_WORKSPACE);

    const descriptions = getWorkspaceScopesDescription(
      ['tool', 'release', '@acme/ui'],
      { cwd },
    );

    expect(Object.keys(descriptions)).toEqual(['tool', 'release', '@acme/ui']);
    expect(descriptions['@acme/ui']).toBe('Shared UI components');
  });
});
