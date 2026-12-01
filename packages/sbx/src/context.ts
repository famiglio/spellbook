/**
 * @file The environment that the commands run in: the working directory, the
 * output streams and the way to run other programs.
 */

import { spawnSync } from 'node:child_process';

// chalk exports the class that sets a color level only as a named export.
// eslint-disable-next-line unicorn/import-style
import chalk, { Chalk, type ChalkInstance } from 'chalk';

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
 * Picks the chalk instance for an environment. `NO_COLOR`, when it is set and
 * not empty, turns the colors off (see https://no-color.org), unless
 * `FORCE_COLOR` asks for them. Otherwise chalk detects what the terminal
 * supports.
 * @param env - The environment variables.
 * @returns The chalk instance to use.
 */
export function chalkFor(env: NodeJS.ProcessEnv): ChalkInstance {
  const isColorTurnedOff =
    Boolean(env['NO_COLOR']) && env['FORCE_COLOR'] === undefined;
  return isColorTurnedOff ? new Chalk({ level: 0 }) : chalk;
}

/**
 * Keeps the process running when the reader of an output stream goes away,
 * for example `sbx --help | head -1`. Writing to the closed pipe then fails
 * with `EPIPE`, which is ignored instead of crashing the process; other
 * errors are thrown as before.
 * @param stream - The output stream, such as `process.stdout`.
 */
export function ignoreClosedPipe(stream: NodeJS.WritableStream): void {
  stream.on('error', (error: NodeJS.ErrnoException) => {
    if (error.code === 'EPIPE' || error.code === 'ERR_STREAM_DESTROYED') return;
    throw error;
  });
}

/**
 * Creates the context of the current process.
 * @returns The context, with the current folder, the process streams,
 * {@link spawnExec} and the default chalk instance, which detects whether the
 * terminal supports colors (and honors `NO_COLOR` and `FORCE_COLOR`).
 */
export function processContext(): Context {
  return {
    cwd: process.cwd(),
    // A reader that went away, as `head` does, closes the stream: then the
    // output is dropped, and the command still finishes its work.
    stdout: (text) => {
      if (!process.stdout.destroyed) process.stdout.write(text);
    },
    stderr: (text) => {
      if (!process.stderr.destroyed) process.stderr.write(text);
    },
    exec: spawnExec,
    chalk: chalkFor(process.env),
    isInteractive: Boolean(process.stdin.isTTY && process.stdout.isTTY),
    ...(process.stdout.isTTY && { columns: process.stdout.columns }),
  };
}
