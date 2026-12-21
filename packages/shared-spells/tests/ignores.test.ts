/**
 * @file Tests for the shared ignore glob patterns.
 */

import path from 'node:path';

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

/**
 * Returns the patterns that match a file, at any depth. `path.matchesGlob` does
 * not enter hidden folders for a leading `**`, as the tools do, so the rest of
 * the pattern is compared with every end of the path.
 *
 * @param file - Path of the file, relative to the project.
 * @returns The matching patterns.
 */
function matchesOf(file: string): string[] {
  const segments = file.split('/');
  const ends = segments.map((_, index) => segments.slice(index).join('/'));

  return all.filter((pattern) =>
    ends.some((end) => path.matchesGlob(end, pattern.replace('**/', ''))),
  );
}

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

  it('has no negated pattern, which CSpell does not accept', () => {
    expect(all.filter((pattern) => pattern.startsWith('!'))).toEqual([]);
  });

  it('ignores build outputs, lock files and downloaded skills', () => {
    expect(all).toEqual(
      expect.arrayContaining([
        '**/node_modules/**',
        '**/dist/**',
        '**/pnpm-lock.yaml',
        '**/Cargo.lock',
        '**/__pycache__/**',
        '**/.agents/skills/**',
        '**/skills-lock.json',
      ]),
    );
  });

  it.each([
    '.agents/skills/deploy/SKILL.md',
    '.aider.chat.history.md',
    '.aider.tags.cache.v4/cache.db',
    '.cargo/registry/src/lib.rs',
    '.changeset/README.md',
    '.changeset/config.json',
    '.claude/settings.local.json',
    '.claude/worktrees/task/src/index.ts',
    '.devcontainer/devcontainer-lock.json',
    'apps/web/next-env.d.ts',
    'dist/index.d.ts',
    'skills-lock.json',
  ])('ignores %s, which a tool generates', (file) => {
    expect(matchesOf(file)).not.toEqual([]);
  });

  it.each([
    '.agents/rules/style.md',
    '.aider.conf.yml',
    '.babelrc',
    '.cargo/config.toml',
    '.changeset/new-rule.md',
    '.claude/commands/review.md',
    '.claude/settings.json',
    '.clinerules',
    '.cursor/rules/style.mdc',
    '.devcontainer/devcontainer.json',
    '.docker/nginx.conf',
    '.editorconfig',
    '.gemini/settings.json',
    '.github/copilot-instructions.md',
    '.github/instructions/style.instructions.md',
    '.prettierrc',
    '.roo/rules/style.md',
    '.vscode/extensions.json',
    '.vscode/settings.json',
    '.windsurf/rules/style.md',
    'AGENTS.md',
    'CLAUDE.md',
    'GEMINI.md',
    'go.work',
    'src/env.d.ts',
    'templates/email.mustache',
    'templates/page.hbs',
  ])('checks %s, which people write', (file) => {
    expect(matchesOf(file)).toEqual([]);
  });
});
