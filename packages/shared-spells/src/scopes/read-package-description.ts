/**
 * @file Reads what a package says about itself.
 */

import { readFileSync } from 'node:fs';
import path from 'node:path';

/**
 * Reads the `description` field of a package `package.json`.
 *
 * @param dir - Absolute path of the package directory.
 * @returns The trimmed description, or `undefined` when it is missing, empty
 * or unreadable.
 */
export function readPackageDescription(dir: string): string | undefined {
  try {
    const manifest = JSON.parse(
      // The folder comes from the project's own workspace list, not from user
      // input, and the scope is never part of the path.
      // nosec: AIK_ts_generic_path_traversal
      readFileSync(path.join(dir, 'package.json'), 'utf8'),
    ) as { description?: unknown };
    const description =
      typeof manifest.description === 'string'
        ? manifest.description.trim()
        : '';

    return description === '' ? undefined : description;
  } catch {
    return undefined;
  }
}
