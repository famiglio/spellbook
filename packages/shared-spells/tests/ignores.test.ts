/**
 * @file Tests for the shared ignore glob patterns.
 */

import { describe, expect, it } from 'vitest';

import * as module from '../src/ignores.js';

const { all, ignorePaths, ignores } = module;

/**
 * Names of the ignore groups, in the order in which `all` combines them.
 */
const GROUPS = [
  'core',
  'node',
  'lockFiles',
  'rust',
  'go',
  'python',
  'aiAgents',
  'toolchains',
  'windows',
  'misc',
] as const;

describe('@famiglio/shared-spells (ignores)', () => {
  it('combines every group in `all`, in order', () => {
    expect(all).toEqual(GROUPS.flatMap((group) => ignores[group]));
  });

  it('has no duplicate patterns', () => {
    expect(new Set(all).size).toBe(all.length);
  });

  it('matches at any depth', () => {
    for (const pattern of all) {
      expect(pattern).toMatch(/^\*\*\//);
    }
  });

  it('exposes every group in the `ignores` dictionary', () => {
    expect(Object.keys(ignores).toSorted((a, b) => a.localeCompare(b))).toEqual(
      [...GROUPS, 'all'].toSorted((a, b) => a.localeCompare(b)),
    );
    for (const group of GROUPS) {
      expect(ignores[group]).toBe(module[group]);
    }
  });

  it('exports a mutable copy of `all` as `ignorePaths`', () => {
    expect(ignorePaths).toEqual(all);
    expect(ignorePaths).not.toBe(all);
  });

  it('exports uppercase aliases of the groups', () => {
    expect(module.CORE_IGNORE_PATHS).toBe(module.core);
    expect(module.LOCK_FILES_IGNORE_PATHS).toBe(module.lockFiles);
    expect(module.AI_AGENTS_IGNORE_PATHS).toBe(module.aiAgents);
    expect(module.ALL_IGNORE_PATHS).toBe(all);
  });

  it('ignores build outputs, lock files and agent instructions', () => {
    expect(all).toEqual(
      expect.arrayContaining([
        '**/node_modules/**',
        '**/dist/**',
        '**/pnpm-lock.yaml',
        '**/Cargo.lock',
        '**/__pycache__/**',
        '**/AGENTS.md',
        '**/skills-lock.json',
      ]),
    );
  });
});
