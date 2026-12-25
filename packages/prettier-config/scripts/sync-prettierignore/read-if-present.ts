/**
 * @file Reads files that can be missing.
 */

import { readFileSync } from 'node:fs';

/**
 * Reads a file that can be missing.
 *
 * @param file - The path of the file.
 * @returns Its text, or `undefined` when it does not exist.
 */
export function readIfPresent(file: string): string | undefined {
  try {
    // The path is a constant. Only the tests pass another one, and the command
    // line accepts no path.
    // nosec: AIK_ts_generic_path_traversal
    return readFileSync(file, 'utf8');
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT') {
      return undefined;
    }
    throw error;
  }
}
