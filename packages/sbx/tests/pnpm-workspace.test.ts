/**
 * @file Tests for the pnpm settings of `pnpm-workspace.yaml`.
 */

import path from 'node:path';

import { afterEach, describe, expect, it } from 'vitest';

import {
  combinePnpmSettings,
  findPnpmWorkspace,
  mergePnpmSettings,
} from '../src/index.js';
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

  it('adds a missing mapping setting', () => {
    expect(
      mergePnpmSettings("packages:\n  - 'packages/*'\n", {
        allowBuilds: { lefthook: true },
      }),
    ).toBe("packages:\n  - 'packages/*'\n\nallowBuilds:\n  lefthook: true\n");
  });

  it('adds only the missing entries to an existing mapping', () => {
    expect(
      mergePnpmSettings('allowBuilds:\n  esbuild: true # keep\n', {
        allowBuilds: { lefthook: true },
      }),
    ).toBe('allowBuilds:\n  esbuild: true # keep\n  lefthook: true\n');
  });

  it('keeps an entry that the project denies', () => {
    const existing = 'allowBuilds:\n  lefthook: false\n';

    expect(
      mergePnpmSettings(existing, { allowBuilds: { lefthook: true } }),
    ).toBe(existing);
  });

  it('throws when a mapping setting is not a mapping', () => {
    expect(() =>
      mergePnpmSettings('allowBuilds: [a]\n', {
        allowBuilds: { lefthook: true },
      }),
    ).toThrow('allowBuilds in pnpm-workspace.yaml is not a mapping');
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

describe('combinePnpmSettings', () => {
  it('joins the lists and the mappings of several tools', () => {
    expect(
      combinePnpmSettings([
        { publicHoistPattern: ['a'], allowBuilds: { lefthook: true } },
        { publicHoistPattern: ['a', 'b'], allowBuilds: { esbuild: true } },
        {},
      ]),
    ).toEqual({
      publicHoistPattern: ['a', 'b'],
      allowBuilds: { lefthook: true, esbuild: true },
    });
  });
});
