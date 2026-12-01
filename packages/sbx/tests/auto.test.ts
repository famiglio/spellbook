/**
 * @file Tests for the choice of tools of `spellbookx init --auto`.
 */

import path from 'node:path';

import { afterEach, describe, expect, it } from 'vitest';

import {
  chooseAutoTools,
  DISTINCT_TOOLS,
  isGitRepository,
  TOOL_NAMES,
} from '../src/index.js';
import { createProject, removeProjects } from './helpers.js';

afterEach(removeProjects);

describe('isGitRepository', () => {
  it('finds a .git folder or file in the folder or a parent', () => {
    const repository = createProject({ '.git/HEAD': 'ref: x\n', 'a/b/c': '' });
    const worktree = createProject({ '.git': 'gitdir: ../x\n' });

    expect(isGitRepository(repository)).toBe(true);
    expect(isGitRepository(path.join(repository, 'a/b'))).toBe(true);
    expect(isGitRepository(worktree)).toBe(true);
  });

  it('is false outside a repository', () => {
    expect(isGitRepository(createProject({ 'package.json': '{}' }))).toBe(
      false,
    );
  });
});

describe('chooseAutoTools', () => {
  it('chooses every tool once in a Git repository', () => {
    const root = createProject({ '.git/HEAD': 'ref: x\n' });

    expect(chooseAutoTools(root)).toEqual({
      tools: [...DISTINCT_TOOLS],
      skipped: [],
    });
    expect(DISTINCT_TOOLS).toEqual(TOOL_NAMES.filter((name) => name !== 'cz'));
  });

  it('leaves out lefthook outside a Git repository', () => {
    const root = createProject({ 'package.json': '{}' });
    const { tools, skipped } = chooseAutoTools(root);

    expect(tools).not.toContain('lefthook');
    expect(skipped).toEqual([
      { name: 'lefthook', reason: 'the project is not in a Git repository' },
    ]);
  });
});
