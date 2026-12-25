/**
 * @file Asks npm for the packages of a workspace.
 */

import { packagesOf } from './packages-of.js';
import { parseJson } from './parse-json.js';
import { run } from './run.js';
import type { WorkspacePackage } from './workspace-package.js';

/**
 * Lists workspace packages with `npm query .workspace`.
 *
 * @param cwd - Directory inside the workspace.
 * @returns The workspace packages.
 */
export function listNpm(cwd: string): Omit<WorkspacePackage, 'isRoot'>[] {
  const output = run('npm', ['query', '.workspace'], cwd);
  return output ? packagesOf(parseJson(output), 'path', cwd) : [];
}
