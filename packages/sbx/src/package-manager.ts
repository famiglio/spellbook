/**
 * @file Builds the command that installs development dependencies with the
 * package manager of the project.
 */

import { existsSync } from 'node:fs';
import path from 'node:path';

import {
  detectPackageManager,
  type WorkspacePackageManager,
} from '@famiglio/shared-spells/discover-workspace-scopes';

/**
 * A program and its arguments.
 */
export interface Command {
  /**
   * The program to run, for example `pnpm`.
   */
  command: string;
  /**
   * The arguments of the program.
   */
  args: string[];
}

/**
 * Finds the package manager of the project in `cwd`.
 * @param cwd - The project folder.
 * @returns The package manager, or `npm` if none is detected.
 */
export function getPackageManager(cwd: string): WorkspacePackageManager {
  return detectPackageManager(cwd)?.manager ?? 'npm';
}

/**
 * Builds the command that installs development dependencies.
 * @param manager - The package manager.
 * @param dependencies - The packages to install.
 * @param cwd - The project folder. In the root of a pnpm workspace, `-w` is
 * added so that pnpm installs the packages there.
 * @param isWorkspaceRoot - Whether `cwd` is the root of a pnpm workspace.
 * By default, whether it holds a `pnpm-workspace.yaml`; a dry run passes
 * `true` for the file that it would create.
 * @returns The command to run.
 */
export function getInstallCommand(
  manager: WorkspacePackageManager,
  dependencies: readonly string[],
  cwd: string,
  isWorkspaceRoot: boolean = existsSync(path.join(cwd, 'pnpm-workspace.yaml')),
): Command {
  switch (manager) {
    case 'pnpm': {
      return {
        command: 'pnpm',
        args: [
          'add',
          '-D',
          ...(isWorkspaceRoot ? ['-w'] : []),
          ...dependencies,
        ],
      };
    }
    case 'yarn': {
      return { command: 'yarn', args: ['add', '-D', ...dependencies] };
    }
    case 'bun': {
      return { command: 'bun', args: ['add', '-d', ...dependencies] };
    }
    case 'npm': {
      return { command: 'npm', args: ['install', '-D', ...dependencies] };
    }
  }
}

/**
 * Builds the command that runs a binary installed in the project.
 * @param manager - The package manager.
 * @param args - The binary and its arguments, for example
 * `['lefthook', 'install']`.
 * @returns The command to run, for example `pnpm exec lefthook install`.
 */
export function getExecCommand(
  manager: WorkspacePackageManager,
  args: readonly string[],
): Command {
  switch (manager) {
    case 'pnpm': {
      return { command: 'pnpm', args: ['exec', ...args] };
    }
    case 'yarn': {
      return { command: 'yarn', args: [...args] };
    }
    case 'bun': {
      return { command: 'bunx', args: [...args] };
    }
    case 'npm': {
      return { command: 'npx', args: ['--no', ...args] };
    }
  }
}

/**
 * Builds the command that runs a `package.json` script.
 * @param manager - The package manager.
 * @param script - The name of the script, for example `lint`.
 * @returns The command to run, for example `pnpm run lint`.
 */
export function getRunCommand(
  manager: WorkspacePackageManager,
  script: string,
): Command {
  return { command: manager, args: ['run', script] };
}

/**
 * The lock file that each package manager writes.
 */
export const LOCK_FILES: Readonly<Record<WorkspacePackageManager, string>> = {
  pnpm: 'pnpm-lock.yaml',
  yarn: 'yarn.lock',
  bun: 'bun.lock',
  npm: 'package-lock.json',
};
