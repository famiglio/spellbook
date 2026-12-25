/**
 * @file Runs the package managers.
 */

import { execFileSync } from 'node:child_process';

/**
 * Runs a command and returns its standard output, or `undefined` when it
 * fails or is not installed.
 *
 * @param command - Executable to run.
 * @param args - Command line arguments.
 * @param cwd - Working directory.
 * @returns The trimmed standard output, or `undefined`.
 */
export function run(
  command: string,
  args: readonly string[],
  cwd: string,
): string | undefined {
  try {
    return execFileSync(command, args, {
      cwd,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
      shell: process.platform === 'win32',
    }).trim();
  } catch {
    return undefined;
  }
}
