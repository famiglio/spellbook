/**
 * @file Asks pnpm for the packages of a workspace.
 */

import { packagesOf } from './packages-of.js';
import { parseJson } from './parse-json.js';
import { run } from './run.js';
import type { WorkspacePackage } from './workspace-package.js';

/**
 * Lists workspace packages with `pnpm ls -r --depth -1 --json`.
 *
 * @param cwd - Directory inside the workspace.
 * @returns The workspace packages.
 */
export function listPnpm(cwd: string): Omit<WorkspacePackage, 'isRoot'>[] {
  const output = run('pnpm', ['ls', '-r', '--depth', '-1', '--json'], cwd);
  return output ? packagesOf(parseJson(output), 'path', cwd) : [];
}
