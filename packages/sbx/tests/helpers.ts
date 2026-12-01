/**
 * @file Test helpers: temporary projects on disk and a context that records
 * the output and the programs that a command runs.
 */

import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// chalk exports the class that sets a color level only as a named export.
// eslint-disable-next-line unicorn/import-style
import { Chalk, type ChalkInstance } from 'chalk';

import type { Context } from '../src/index.js';

/**
 * Temporary folders created by {@link createProject}.
 */
const created: string[] = [];

/**
 * Creates a temporary folder with the given files. Objects are written as
 * JSON, strings as they are.
 * @param files - Files to create, keyed by their path relative to the folder.
 * @returns The absolute path of the folder.
 */
export function createProject(
  files: Readonly<Record<string, object | string>>,
): string {
  const root = mkdtempSync(path.join(os.tmpdir(), 'spellbookx-'));
  created.push(root);

  for (const [file, content] of Object.entries(files)) {
    const target = path.join(root, file);
    mkdirSync(path.dirname(target), { recursive: true });
    writeFileSync(
      target,
      typeof content === 'string' ? content : JSON.stringify(content),
    );
  }

  return root;
}

/**
 * Removes the folders created by {@link createProject}.
 */
export function removeProjects(): void {
  for (const root of created.splice(0)) {
    rmSync(root, { recursive: true, force: true });
  }
}

/**
 * Creates a chalk instance with a fixed color level, so that the output does
 * not depend on the terminal that runs the tests.
 * @param level - `0` writes no colors, `1` writes the 16 basic colors, `3`
 * writes true colors.
 * @returns A chalk instance with that level.
 */
export function createChalk(level: 0 | 1 | 3): ChalkInstance {
  return new Chalk({ level });
}

/**
 * A context that records what a command does.
 */
export interface TestContext extends Context {
  /**
  Everything written to the standard output.
  */
  out: () => string;
  /**
  Everything written to the standard error.
  */
  err: () => string;
  /**
  The programs that were run, with their arguments and folder.
  */
  calls: { command: string; args: readonly string[]; cwd: string }[];
}

/**
 * Creates a context that records the output and the programs that are run.
 * @param cwd - The working folder.
 * @param exitCode - The exit code of every program that is run.
 * @param colorLevel - The chalk color level: `0` writes no colors.
 * @returns A context that records the output and the programs it runs.
 */
export function createContext(
  cwd = process.cwd(),
  exitCode = 0,
  colorLevel: 0 | 1 = 0,
): TestContext {
  let stdout = '';
  let stderr = '';
  const calls: TestContext['calls'] = [];

  return {
    cwd,
    stdout: (text) => (stdout += text),
    stderr: (text) => (stderr += text),
    exec: (command, args, folder) => {
      calls.push({ command, args, cwd: folder });
      return exitCode;
    },
    chalk: createChalk(colorLevel),
    out: () => stdout,
    err: () => stderr,
    calls,
  };
}
