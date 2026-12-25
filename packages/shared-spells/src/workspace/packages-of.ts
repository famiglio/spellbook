/**
 * @file Reads the packages from what a package manager answers.
 */

import path from 'node:path';

import type { WorkspacePackage } from './workspace-package.js';

/**
 * Converts parsed workspace entries into packages, skipping entries without a
 * `name` or a directory.
 *
 * @param entries - Parsed workspace entries.
 * @param key - Entry field holding the package directory.
 * @param root - Directory that relative package directories resolve against.
 * @returns The workspace packages.
 */
export function packagesOf(
  entries: unknown,
  key: string,
  root: string,
): Omit<WorkspacePackage, 'isRoot'>[] {
  if (!Array.isArray(entries)) return [];

  return entries
    .map((entry: Record<string, unknown> | null | undefined) => ({
      name: entry?.['name'],
      dir: entry?.[key],
    }))
    .filter(
      (entry): entry is { name: string; dir: string } =>
        typeof entry.name === 'string' && typeof entry.dir === 'string',
    )
    .map(({ name, dir }) => ({ name, dir: path.resolve(root, dir) }));
}
