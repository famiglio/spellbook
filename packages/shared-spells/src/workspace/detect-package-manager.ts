/**
 * @file Finds which package manager a workspace uses.
 */

import { existsSync } from 'node:fs';
import path from 'node:path';

import { readJson } from './read-json.js';
import type { WorkspacePackageManager } from './workspace-package.js';

/**
 * Package managers recognized in the `packageManager` field of `package.json`.
 */
const PACKAGE_MANAGERS: ReadonlySet<string> = new Set([
  'pnpm',
  'yarn',
  'npm',
  'bun',
]);

/**
 * Files that identify each package manager, in detection order.
 */
const LOCK_FILES: readonly (readonly [string, WorkspacePackageManager])[] = [
  ['pnpm-lock.yaml', 'pnpm'],
  ['pnpm-workspace.yaml', 'pnpm'],
  ['yarn.lock', 'yarn'],
  ['bun.lock', 'bun'],
  ['bun.lockb', 'bun'],
  ['package-lock.json', 'npm'],
];

/**
 * Detects the workspace package manager by walking up from `cwd`, looking at
 * the `packageManager` field of each `package.json` and at known lock files.
 *
 * @param cwd - Directory to start from.
 * @returns The detected package manager and the directory it was found in.
 */
export function detectPackageManager(
  cwd: string,
): { manager: WorkspacePackageManager; root: string } | undefined {
  let dir = path.resolve(cwd);

  for (;;) {
    // 1. What the project declares wins.
    const manifest = readJson(path.join(dir, 'package.json')) as
      { packageManager?: unknown } | undefined;
    const declared =
      typeof manifest?.packageManager === 'string'
        ? manifest.packageManager.split('@', 1)[0]
        : undefined;

    if (declared && PACKAGE_MANAGERS.has(declared)) {
      return { manager: declared as WorkspacePackageManager, root: dir };
    }

    // 2. Without it, the lock file says who wrote it.
    for (const [file, manager] of LOCK_FILES) {
      if (existsSync(path.join(dir, file))) return { manager, root: dir };
    }

    // 3. Go up one folder, until the root of the disk.
    const parent = path.dirname(dir);
    if (parent === dir) return undefined;
    dir = parent;
  }
}
