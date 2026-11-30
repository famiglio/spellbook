/**
 * @file Test helpers that create temporary workspaces on disk.
 */

import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';

/**
 * Files to create, keyed by their path relative to the workspace root.
 * Objects are written as JSON, strings as they are.
 */
export type WorkspaceFiles = Readonly<Record<string, object | string>>;

/**
 * Temporary folders created by {@link createWorkspace}, removed by
 * {@link removeWorkspaces}.
 */
const created: string[] = [];

/**
 * Creates a temporary folder with the given files.
 *
 * @param files - Files to create, keyed by their relative path.
 * @returns The absolute path of the temporary folder.
 */
export function createWorkspace(files: WorkspaceFiles): string {
  const root = mkdtempSync(path.join(os.tmpdir(), 'shared-spells-'));
  created.push(root);

  for (const [file, content] of Object.entries(files)) {
    const target = path.join(root, file);
    mkdirSync(path.dirname(target), { recursive: true });
    writeFileSync(
      target,
      typeof content === 'string' ? content : JSON.stringify(content),
    );
  }

  return root;
}

/**
 * Removes every folder created by {@link createWorkspace}.
 */
export function removeWorkspaces(): void {
  for (const root of created.splice(0)) {
    rmSync(root, { recursive: true, force: true });
  }
}

/**
 * Bun workspace with two `@acme` packages, an unscoped package, a package
 * without a name and a package excluded by a negated glob.
 */
export const BUN_WORKSPACE: WorkspaceFiles = {
  'package.json': {
    name: 'acme',
    private: true,
    workspaces: ['packages/*', '!packages/excluded'],
  },
  'bun.lock': '',
  'packages/ui/package.json': {
    name: '@acme/ui',
    description: '  Shared UI components  ',
  },
  'packages/api/package.json': { name: '@acme/api', description: '' },
  'packages/tool/package.json': { name: 'tool' },
  'packages/unnamed/package.json': { private: true },
  'packages/excluded/package.json': { name: '@other/excluded' },
};
