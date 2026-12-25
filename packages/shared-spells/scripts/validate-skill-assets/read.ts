/**
 * @file Reads the files of the repository.
 */

import { readFileSync } from 'node:fs';
import path from 'node:path';

/**
 * Reads a file of the repository.
 *
 * @param parts - The parts of its path.
 * @returns The text.
 */
export function read(...parts: string[]): string {
  // The paths come from the folders of the repository, and the command line
  // accepts no path.
  // nosec: AIK_ts_generic_path_traversal
  return readFileSync(path.join(...parts), 'utf8');
}
