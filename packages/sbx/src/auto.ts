/**
 * @file The tools that `spellbookx init --auto` sets up: every tool that
 * fits the project.
 */

import { existsSync } from 'node:fs';
import path from 'node:path';

import { TOOL_NAMES, type ToolName } from './tools.js';

/**
 * Every tool once: `cz` is left out, because it sets up the same files as
 * `czg`.
 */
export const DISTINCT_TOOLS: readonly ToolName[] = TOOL_NAMES.filter(
  (name) => name !== 'cz',
);

/**
 * A tool that `--auto` leaves out, and why.
 */
export interface SkippedTool {
  /**
   * The tool.
   */
  name: ToolName;
  /**
   * Why it does not fit the project.
   */
  reason: string;
}

/**
 * Checks whether a folder is inside a Git repository: it or a parent folder
 * holds a `.git` folder, or a `.git` file for a worktree or a submodule.
 * @param cwd - The folder to check.
 * @returns `true` inside a Git repository.
 */
export function isGitRepository(cwd: string): boolean {
  let dir = path.resolve(cwd);
  for (;;) {
    if (existsSync(path.join(dir, '.git'))) return true;
    const parent = path.dirname(dir);
    if (parent === dir) return false;
    dir = parent;
  }
}

/**
 * Chooses the tools that fit a project, for `spellbookx init --auto`: every
 * tool, except Lefthook outside a Git repository, where it cannot install
 * its hooks.
 * @param cwd - The project folder.
 * @returns The tools to set up, and the ones left out with the reason.
 */
export function chooseAutoTools(cwd: string): {
  tools: ToolName[];
  skipped: SkippedTool[];
} {
  const skipped: SkippedTool[] = [];
  const tools = DISTINCT_TOOLS.filter((name) => {
    if (name === 'lefthook' && !isGitRepository(cwd)) {
      skipped.push({
        name,
        reason: 'the project is not in a Git repository',
      });
      return false;
    }
    return true;
  });

  return { tools, skipped };
}
