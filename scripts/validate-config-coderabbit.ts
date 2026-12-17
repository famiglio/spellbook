/**
 * @file Validates `.coderabbit.yaml` (or a given configuration file) with the
 * CodeRabbit CLI (`coderabbit config validate`), shows its report, and exits
 * with its exit code. Checks first that `coderabbit` is installed. Only reads
 * files: there is no `--fix`.
 */

import { spawnSync } from 'node:child_process';
import { existsSync, statSync } from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';

import { commandCall } from './lib/command-call.ts';
import { requireCommand } from './lib/require-command.ts';

/**
 * The default CodeRabbit configuration file.
 */
export const CODERABBIT_FILE = '.coderabbit.yaml';

const CODERABBIT_URL = 'https://docs.coderabbit.ai/cli';

/**
 * Runs the CodeRabbit validator with arguments in a folder and returns its
 * exit code.
 */
export type ValidatorRunner = (args: readonly string[], root: string) => number;

/**
 * Where a run works, and what it uses.
 */
export interface RunOptions {
  /**
   * The arguments of the command line.
   */
  readonly args: readonly string[];
  /**
   * The folder where the command runs.
   */
  readonly root: string;
  /**
   * Runs `coderabbit` with arguments. Tests use a fake one.
   */
  readonly runValidator: ValidatorRunner;
}

/**
 * Checks the optional configuration file argument and builds the arguments for
 * `coderabbit`.
 *
 * @param positionals - The positional arguments from the command line.
 * @param root - The folder where the command runs.
 * @returns The arguments to pass to `coderabbit`.
 */
export function resolveConfigArgs(
  positionals: readonly string[],
  root: string,
): string[] {
  if (positionals.length > 1) {
    throw new Error('Pass at most one configuration file to validate.');
  }
  const [file] = positionals;
  const targetName = file ?? CODERABBIT_FILE;
  const target = path.resolve(root, targetName);
  if (!existsSync(target) || !statSync(target).isFile()) {
    throw new Error(`"${targetName}" is not a file that exists.`);
  }
  return file === undefined
    ? ['config', 'validate']
    : ['config', 'validate', file];
}

/**
 * Normalizes path separators in custom configuration arguments on Windows so
 * shell validation accepts nested relative paths.
 *
 * @param args - The arguments for `coderabbit`.
 * @param platform - The system that runs the script.
 * @returns The normalized arguments.
 */
export function normalizeValidatorArgs(
  args: readonly string[],
  platform: NodeJS.Platform = process.platform,
): string[] {
  return platform === 'win32'
    ? args.map((argument) => argument.replaceAll('\\', '/'))
    : [...args];
}

/**
 * Runs `coderabbit` in a folder, with its report shown in the terminal.
 *
 * @param args - The arguments for `coderabbit`.
 * @param root - The folder where the command runs.
 * @returns The exit code of `coderabbit`, or 1 when a signal stopped it.
 */
export function runCoderabbit(args: readonly string[], root: string): number {
  const {
    args: callArgs,
    file,
    shell,
  } = commandCall('coderabbit', normalizeValidatorArgs(args));
  const result = spawnSync(file, callArgs, {
    cwd: root,
    shell,
    stdio: 'inherit',
  });
  if (result.error !== undefined) {
    throw new Error(
      `Cannot run coderabbit: ${result.error.message}. Install it from ${CODERABBIT_URL}.`,
      { cause: result.error },
    );
  }
  return result.status ?? 1;
}

/**
 * Validates the CodeRabbit configuration file and returns the exit code.
 *
 * @param options - Where to work, and what to use.
 * @returns The exit code of the validator.
 */
export function run(options: RunOptions): number {
  const { positionals } = parseArgs({
    allowPositionals: true,
    args: [...options.args],
    options: {},
  });
  const validatorArgs = resolveConfigArgs(positionals, options.root);
  return options.runValidator(validatorArgs, options.root);
}

if (import.meta.main) {
  try {
    requireCommand('coderabbit', {
      reason: 'The script needs it to validate the CodeRabbit configuration.',
      url: CODERABBIT_URL,
    });
    process.exitCode = run({
      args: process.argv.slice(2),
      root: process.cwd(),
      runValidator: runCoderabbit,
    });
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  }
}
