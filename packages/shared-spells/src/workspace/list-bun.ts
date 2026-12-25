/**
 * @file Finds the packages of a Bun workspace.
 */

import { globSync } from 'node:fs';
import path from 'node:path';

import { packagesOf } from './packages-of.js';
import { readJson } from './read-json.js';
import type { WorkspacePackage } from './workspace-package.js';

/**
 * Lists workspace packages for Bun, which has no command that lists only
 * local packages: the `workspaces` globs of the root `package.json` are
 * expanded and each matched `package.json` is read.
 *
 * @param root - Workspace root directory.
 * @returns The workspace packages.
 */
export function listBun(root: string): Omit<WorkspacePackage, 'isRoot'>[] {
  // 1. Read the globs, which can be a list or an object with a list.
  const manifest = readJson(path.join(root, 'package.json')) as
    { workspaces?: unknown } | undefined;
  const workspaces = manifest?.workspaces;
  const patterns: unknown = Array.isArray(workspaces)
    ? workspaces
    : (workspaces as { packages?: unknown } | undefined)?.packages;

  if (!Array.isArray(patterns)) return [];

  // 2. A glob that starts with `!` leaves packages out.
  const globs = patterns.filter(
    (pattern): pattern is string => typeof pattern === 'string',
  );
  const include = globs
    .filter((pattern) => !pattern.startsWith('!'))
    .map((pattern) => `${pattern}/package.json`);
  const exclude = globs
    .filter((pattern) => pattern.startsWith('!'))
    .map((pattern) => `${pattern.slice(1)}/package.json`);

  const files = globSync(include, { cwd: root, exclude });

  // 3. Read each package that the globs found.
  const entries = files.map((file) => ({
    ...(readJson(path.join(root, file)) as object | undefined),
    dir: path.dirname(file),
  }));

  return packagesOf(entries, 'dir', root);
}
