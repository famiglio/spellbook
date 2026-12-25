/**
 * @file Asks Yarn for the packages of a workspace.
 */

import { packagesOf } from './packages-of.js';
import { parseJson } from './parse-json.js';
import { run } from './run.js';
import type { WorkspacePackage } from './workspace-package.js';

/**
 * Lists workspace packages with `yarn workspaces list --json` (Yarn 2+) or
 * `yarn workspaces info` (Yarn 1).
 *
 * @param cwd - Directory inside the workspace.
 * @param root - Workspace root, which Yarn locations are relative to.
 * @returns The workspace packages.
 */
export function listYarn(
  cwd: string,
  root: string,
): Omit<WorkspacePackage, 'isRoot'>[] {
  const version = run('yarn', ['--version'], cwd);
  if (!version) return [];

  // Yarn 1 has another command, which gives one object with every package.
  if (version.startsWith('1.')) {
    const output = run('yarn', ['--silent', 'workspaces', 'info'], cwd);
    const info = output ? parseJson(output) : undefined;
    if (!info || typeof info !== 'object') return [];

    const entries = Object.entries(info as Record<string, unknown>).map(
      ([name, value]) => ({
        name,
        location: (value as { location?: unknown } | null)?.location,
      }),
    );
    return packagesOf(entries, 'location', root);
  }

  // Yarn 2 and later give one JSON object on each line.
  const output = run('yarn', ['workspaces', 'list', '--json'], cwd);
  return output
    ? packagesOf(
        output.split('\n').map((line) => parseJson(line)),
        'location',
        root,
      )
    : [];
}
