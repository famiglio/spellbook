/**
 * @file Lists the files that a package publishes.
 */

import { existsSync, readdirSync } from 'node:fs';
import path from 'node:path';

/**
 * Lists the files of a folder and of the folders inside it, dotfiles included.
 *
 * @param folder - The path of the folder, which can be missing.
 * @returns The sorted paths, relative to the folder, with `/`.
 */
export function listFiles(folder: string): string[] {
  return existsSync(folder)
    ? readdirSync(folder, { recursive: true, withFileTypes: true })
        .filter((entry) => entry.isFile())
        .map((entry) =>
          path
            .relative(folder, path.join(entry.parentPath, entry.name))
            .replaceAll(path.sep, '/'),
        )
        .toSorted((a, b) => a.localeCompare(b))
    : [];
}
