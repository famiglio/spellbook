/**
 * @file The environment that the commands run in: the working directory, the
 * output streams and the way to run other programs.
 */

import { spawnSync } from 'node:child_process';

import chalk, { type ChalkInstance } from 'chalk';

/**
 * Runs a program and waits for it to finish.
 * @param command - The program to run, for example `pnpm`.
 * @param args - The arguments of the program.
 * @param cwd - The folder to run it in.
 * @returns The exit code of the program.
 */
export type Exec = (
  command: string,
  args: readonly string[],
  cwd: string,
) => number;

/**
 * The environment of a command.
 */
export interface Context {
  /**
   * The folder that the command works in.
   */
  cwd: string;
  /**
   * Writes normal output, such as the help text.
   */
  stdout: (text: string) => void;
  /**
   * Writes error messages.
   */
  stderr: (text: string) => void;
  /**
   * Runs another program, such as the package manager.
   */
  exec: Exec;
  /**
   * Colors the output. Its color level decides whether colors are written.
   */
  chalk: ChalkInstance;
  /**
   * Whether someone can answer questions: the input and the output are a
   * terminal. Without it, commands never ask anything.
   */
  isInteractive?: boolean;
  /**
   * The width of the terminal that the output goes to. Without it, the
   * output is not a terminal, for example a pipe, a file or CI, and the
   * banner is not printed.
   */
  columns?: number;
}

/**
 * Runs a program with the terminal of this process, so that its output is
 * shown as it is written.
 * @param command - The program to run.
 * @param args - The arguments of the program.
 * @param cwd - The folder to run it in.
 * @returns The exit code of the program, or `1` if it could not be started.
 */
export const spawnExec: Exec = (command, args, cwd) => {
  const result = spawnSync(command, args, {
    cwd,
    stdio: 'inherit',
    // Package managers are `.cmd` scripts on Windows, which need a shell.
    shell: process.platform === 'win32',
  });

  return result.status ?? 1;
};

/**
 * Creates the context of the current process.
 * @returns The context, with the current folder, the process streams,
 * {@link spawnExec} and the default chalk instance, which detects whether the
 * terminal supports colors (and honors `NO_COLOR` and `FORCE_COLOR`).
 */
export function processContext(): Context {
  return {
    cwd: process.cwd(),
    stdout: (text) => process.stdout.write(text),
    stderr: (text) => process.stderr.write(text),
    exec: spawnExec,
    chalk,
    isInteractive: Boolean(process.stdin.isTTY && process.stdout.isTTY),
    ...(process.stdout.isTTY && { columns: process.stdout.columns }),
  };
}
