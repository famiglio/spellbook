/**
 * @file Reads JSON files that can be missing.
 */

import { existsSync, readFileSync } from 'node:fs';

import { parseJson } from './parse-json.js';

/**
 * Reads and parses a JSON file, returning `undefined` when it is missing or
 * invalid.
 *
 * @param file - Absolute path of the JSON file.
 * @returns The parsed content, or `undefined`.
 */
export function readJson(file: string): unknown {
  // Every caller reads the `package.json` of the project or of its workspace
  // packages, not a path from user input.
  // nosec: AIK_ts_generic_path_traversal
  return existsSync(file) ? parseJson(readFileSync(file, 'utf8')) : undefined;
}
