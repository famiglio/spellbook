/**
 * @file Compares `assets/.prettierignore` with the patterns of
 * `src/prettierignore.ts`, which is its only source. Checks by default; writes
 * the file with `--fix`. The `build` script runs it with `--fix`.
 */

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';

import { prettierIgnoreFile } from '../src/prettierignore.ts';

const ASSET = path.join(import.meta.dirname, '..', 'assets', '.prettierignore');

/**
 * Reads a file that can be missing.
 *
 * @param file - The path of the file.
 * @returns Its text, or `undefined` when it does not exist.
 */
function readIfPresent(file: string): string | undefined {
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

/**
 * Checks the file, or updates it with `--fix`, and prints the result.
 *
 * @param args - The arguments of the command line.
 * @param file - The path of the file. Tests use a temporary one.
 * @returns The exit code: 1 when the file is different, and stays so.
 */
export function run(args: readonly string[], file: string = ASSET): number {
  const { values } = parseArgs({
    args: [...args],
    options: { fix: { default: false, type: 'boolean' } },
  });
  const name = path.basename(file);
  if (readIfPresent(file) === prettierIgnoreFile) {
    console.log(`${name} is up to date.`);
    return 0;
  }
  if (!values.fix) {
    console.error(`${name} is different from src/prettierignore.ts.`);
    console.error('Run this script again with --fix to update.');
    return 1;
  }
  mkdirSync(path.dirname(file), { recursive: true });
  // The path is a constant. Only the tests pass another one, and the command
  // line accepts no path.
  // nosec: AIK_ts_generic_path_traversal
  writeFileSync(file, prettierIgnoreFile);
  console.log(`Updated ${name}.`);
  return 0;
}

if (import.meta.main) {
  try {
    process.exitCode = run(process.argv.slice(2));
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  }
}
