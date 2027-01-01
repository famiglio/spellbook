/**
 * @file Runs the real Git in a temporary home folder, without the settings of
 * the computer that runs the tests.
 */

import { spawnSync } from 'node:child_process';
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

/**
 * The `assets/` folder of the package, which holds the files to test.
 */
export const ASSETS = path.join(path.dirname(import.meta.dirname), 'assets');

/**
 * The result of a Git command.
 */
export interface GitResult {
  readonly status: number | null;
  readonly stderr: string;
  readonly stdout: string;
}

/**
 * A temporary home folder with one repository.
 */
export interface Sandbox {
  /**
   * Runs Git in the repository.
   *
   * @param args - The arguments of the command line.
   * @returns What Git printed, and its exit code.
   */
  readonly git: (...args: string[]) => GitResult;
  /**
   * The home folder, where Git looks for `~/.gitconfig.local`.
   */
  readonly home: string;
  /**
   * Deletes the folder.
   */
  readonly remove: () => void;
  /**
   * Writes a file of the repository.
   *
   * @param file - Its path in the repository.
   * @param content - Its text.
   */
  readonly write: (file: string, content: string) => void;
}

/**
 * Creates a home folder whose global configuration is a copy of files of
 * the package, as the README says, and an empty repository in it.
 *
 * @param files - The configuration files of the package to copy, in order.
 * @returns The functions to use and delete the folder.
 */
export function createSandbox(...files: string[]): Sandbox {
  const home = mkdtempSync(path.join(tmpdir(), 'git-config-'));
  const repository = path.join(home, 'repository');
  const globalConfig = path.join(home, 'global.gitconfig');
  mkdirSync(repository);
  writeFileSync(
    globalConfig,
    files
      .map((file) => readFileSync(path.join(ASSETS, file), 'utf8'))
      .join('\n'),
  );

  // A Git hook sets variables such as GIT_DIR, which would point Git at the
  // repository of the package.
  const inherited = Object.entries(process.env).filter(
    ([name]) => !/^(?:GIT_|XDG_CONFIG_HOME$)/i.test(name),
  );
  const env = {
    ...Object.fromEntries(inherited),
    GIT_CONFIG_GLOBAL: globalConfig,
    GIT_CONFIG_NOSYSTEM: '1',
    // No test may wait for a person: a command that opens an editor fails.
    GIT_EDITOR: 'false',
    GIT_TERMINAL_PROMPT: '0',
    HOME: home,
    LC_ALL: 'C',
    USERPROFILE: home,
  };

  const git = (...args: string[]): GitResult => {
    const { error, status, stderr, stdout } = spawnSync('git', args, {
      cwd: repository,
      encoding: 'utf8',
      env,
    });
    if (error) throw error;
    return { status, stderr, stdout };
  };

  git('init', '--quiet');
  return {
    git,
    home,
    remove: () => {
      rmSync(home, { force: true, recursive: true });
    },
    write: (file, content) => {
      const target = path.join(repository, file);
      mkdirSync(path.dirname(target), { recursive: true });
      // A test helper: a fixed name inside the temporary folder of the test.
      // nosec: AIK_ts_generic_path_traversal
      writeFileSync(target, content);
    },
  };
}
