/**
 * @file Checks that the companion skill of each package agrees with the files
 * that the package publishes in `assets/`. It only checks, and has no `--fix`:
 * the text of a skill is written by hand.
 */

import { existsSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';

import { findProblems } from './find-problems.ts';

const PACKAGES = path.join(import.meta.dirname, '..', '..', '..');

/**
 * Checks every package, and prints the result.
 *
 * @param args - The arguments of the command line: there are none.
 * @param packages - The folder of the packages. Tests use a temporary one.
 * @returns The exit code: 1 when a skill and its package disagree.
 */
export function run(
  args: readonly string[],
  packages: string = PACKAGES,
): number {
  parseArgs({ args: [...args], options: {} });
  const names = readdirSync(packages).filter((name) =>
    existsSync(path.join(packages, name, 'package.json')),
  );
  if (names.length === 0) {
    throw new Error(`No package found in ${packages}.`);
  }
  let isFailed = false;
  for (const name of names) {
    const problems = findProblems(path.join(packages, name));
    for (const problem of problems) {
      isFailed = true;
      console.error(`${name}: ${problem}`);
    }
  }
  if (isFailed) {
    return 1;
  }
  console.log(`The skills agree with the assets of ${names.length} packages.`);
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
