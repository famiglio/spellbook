/**
 * @file Tests for the pnpm settings of `pnpm-workspace.yaml`.
 */

import path from 'node:path';

import { afterEach, describe, expect, it } from 'vitest';

import { findPnpmWorkspace, mergePnpmSettings } from '../src/index.js';
import { createProject, removeProjects } from './helpers.js';

const SETTINGS = {
  publicHoistPattern: ['*prettier-plugin-*', '@prettier/plugin-*'],
};

afterEach(removeProjects);

describe('mergePnpmSettings', () => {
  it('creates the settings in a new file', () => {
    expect(mergePnpmSettings('', SETTINGS)).toBe(
      "publicHoistPattern:\n  - '*prettier-plugin-*'\n  - '@prettier/plugin-*'\n",
    );
  });

  it('adds a missing setting at the end, keeping the comments', () => {
    const existing = "# Workspace\npackages:\n  - 'packages/*' # all\n";

    expect(mergePnpmSettings(existing, SETTINGS)).toBe(
      "# Workspace\npackages:\n  - 'packages/*' # all\n\npublicHoistPattern:\n  - '*prettier-plugin-*'\n  - '@prettier/plugin-*'\n",
    );
  });

  it('adds only the missing items to an existing list', () => {
    const existing =
      "publicHoistPattern:\n  - '*eslint*'\n  - '*prettier-plugin-*'\n";

    expect(mergePnpmSettings(existing, SETTINGS)).toBe(
      "publicHoistPattern:\n  - '*eslint*'\n  - '*prettier-plugin-*'\n  - '@prettier/plugin-*'\n",
    );
  });

  it('returns the same text when nothing changes', () => {
    const existing =
      'publicHoistPattern: ["*prettier-plugin-*", "@prettier/plugin-*"]\n';

    expect(mergePnpmSettings(existing, SETTINGS)).toBe(existing);
  });

  it('throws on invalid YAML', () => {
    expect(() => mergePnpmSettings('a: [', SETTINGS)).toThrow(
      'is not valid YAML',
    );
  });

  it('throws when the file does not hold a mapping', () => {
    expect(() => mergePnpmSettings('- a\n', SETTINGS)).toThrow(
      'does not hold a mapping',
    );
  });

  it('throws when the setting is not a list', () => {
    expect(() =>
      mergePnpmSettings('publicHoistPattern: x\n', SETTINGS),
    ).toThrow('publicHoistPattern in pnpm-workspace.yaml is not a list');
  });
});

describe('findPnpmWorkspace', () => {
  it('finds the file in a parent folder', () => {
    const root = createProject({ 'pnpm-workspace.yaml': '', 'a/b/x': '' });

    expect(findPnpmWorkspace(path.join(root, 'a/b'))).toBe(
      path.join(root, 'pnpm-workspace.yaml'),
    );
  });

  it('points to a new file in the folder when there is none', () => {
    const root = createProject({ 'package.json': {} });

    expect(findPnpmWorkspace(root)).toBe(
      path.join(root, 'pnpm-workspace.yaml'),
    );
  });
});
