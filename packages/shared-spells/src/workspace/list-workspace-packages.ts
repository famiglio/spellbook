/**
 * @file Lists the packages of the current workspace, by asking its package
 * manager (pnpm, Yarn, npm or Bun).
 */

import path from 'node:path';

import { detectPackageManager } from './detect-package-manager.js';
import { listBun } from './list-bun.js';
import { listNpm } from './list-npm.js';
import { listPnpm } from './list-pnpm.js';
import { listYarn } from './list-yarn.js';
import type {
  DiscoverWorkspaceScopesOptions,
  WorkspacePackage,
  WorkspacePackageManager,
} from './workspace-package.js';

/**
 * Workspace packages already listed, keyed by working directory and package
 * manager, so that repeated calls do not run the package manager again.
 */
const cache = new Map<string, readonly WorkspacePackage[]>();

/**
 * Lists the packages defined in the current workspace, including the root
 * package.
 *
 * The package manager is detected from the `packageManager` field or the lock
 * files, unless given, and asked for the workspace packages:
 * `pnpm ls -r --depth -1 --json`, `yarn workspaces list --json` (Yarn 2+),
 * `yarn workspaces info` (Yarn 1) or `npm query .workspace`. For Bun the
 * `workspaces` globs of the root `package.json` are read directly.
 * Results are cached per working directory and package manager. If detection
 * or the command fails, an empty list is returned instead of throwing.
 *
 * @param options - Working directory and optional package manager.
 * @returns The workspace packages, with their names, absolute directories and
 * whether each one is the workspace root.
 * @example
 * ```ts
 * const packages = listWorkspacePackages();
 * // => [{ name: '@famiglio/eslint-plugin', dir: '/repo/packages/eslint-plugin', isRoot: false }, ...]
 * ```
 */
export function listWorkspacePackages(
  options: DiscoverWorkspaceScopesOptions = {},
): readonly WorkspacePackage[] {
  // 1. Find the package manager. The one of the options wins.
  const cwd = path.resolve(options.cwd ?? process.cwd());
  const detected = detectPackageManager(cwd);
  const manager = options.packageManager ?? detected?.manager;
  const root = detected?.root ?? cwd;

  // 2. Do not run it twice for the same folder.
  const key = `${manager ?? ''}:${cwd}`;
  const cached = cache.get(key);
  if (cached) return cached;

  // 3. Ask it for the packages, and mark the root.
  const listers: Record<
    WorkspacePackageManager,
    () => Omit<WorkspacePackage, 'isRoot'>[]
  > = {
    pnpm: () => listPnpm(cwd),
    yarn: () => listYarn(cwd, root),
    npm: () => listNpm(cwd),
    bun: () => listBun(root),
  };
  const packages = (manager ? listers[manager]() : []).map(
    (workspacePackage) => ({
      ...workspacePackage,
      isRoot: workspacePackage.dir === root,
    }),
  );

  cache.set(key, packages);
  return packages;
}
