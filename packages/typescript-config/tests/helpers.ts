/**
 * @file Helpers shared by the tests that run `tsc` on the presets.
 */

import { execFile } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, symlinkSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

/**
 * Folder of `@famiglio/typescript-config`.
 */
export const PACKAGE_DIR: string = fileURLToPath(
  new URL('..', import.meta.url),
);

/**
 * Reads and parses a JSON file.
 *
 * @param file - Absolute path of the file.
 * @returns The parsed content.
 */
export function readJson<T>(file: string): T {
  // A test helper: the manifests of this package and of installed ones.
  // nosec: AIK_ts_generic_path_traversal
  return JSON.parse(readFileSync(file, 'utf8')) as T;
}

/**
 * Finds the `tsc` script of a TypeScript package installed in this package.
 *
 * @param name - Package name in `node_modules`, such as `typescript`.
 * @returns The absolute path of its `tsc` script.
 */
export function tscOf(name: string): string {
  const manifestPath = path.join(
    PACKAGE_DIR,
    'node_modules',
    name,
    'package.json',
  );
  const { bin } = readJson<{ bin: Record<string, string> }>(manifestPath);
  const script = Object.values(bin)[0];
  if (script === undefined) {
    throw new Error(`${name} has no bin`);
  }
  return path.join(path.dirname(manifestPath), script);
}

/**
 * Subpaths of the exported presets, such as `check/node-app.json`.
 */
export const EXPORTED_PRESETS: readonly string[] = Object.keys(
  readJson<{ exports: Record<string, string> }>(
    path.join(PACKAGE_DIR, 'package.json'),
  ).exports,
)
  .filter((key) => key !== './package.json')
  .map((key) => key.slice(2));

/**
 * Creates an empty scratch folder in which projects can extend the presets by
 * package name, as consumers do.
 *
 * @param folder - Absolute path of the scratch folder.
 */
export function createScratchFolder(folder: string): void {
  rmSync(folder, { recursive: true, force: true });
  const link = path.join(
    folder,
    'node_modules',
    '@famiglio',
    'typescript-config',
  );
  mkdirSync(path.dirname(link), { recursive: true });
  symlinkSync(PACKAGE_DIR, link, 'junction');
}

/**
 * Result of a command.
 */
export interface CommandResult {
  /**
   * Whether the command exited with code 0.
   */
  readonly ok: boolean;
  /**
   * Standard output and standard error together.
   */
  readonly output: string;
}

/**
 * Runs a script with the current Node.js.
 *
 * @param args - Script path and its arguments; empty script runs Node.js
 *   directly with the remaining arguments.
 * @param cwd - Working folder.
 * @returns Whether it succeeded, and its output.
 */
export async function runNode(
  args: readonly string[],
  cwd: string,
): Promise<CommandResult> {
  try {
    const { stdout, stderr } = await execFileAsync(process.execPath, args, {
      cwd,
    });
    return { ok: true, output: stdout + stderr };
  } catch (error) {
    const { stdout = '', stderr = '' } = error as {
      stdout?: string;
      stderr?: string;
    };
    return { ok: false, output: stdout + stderr };
  }
}
