/**
 * @file Internal helper for building global ignore flat ESLint config entries.
 */

import { existsSync } from 'node:fs';
import path from 'node:path';

import type { Linter } from 'eslint';
import { defineConfig, globalIgnores, includeIgnoreFile } from 'eslint/config';
import { ignores as sharedIgnores } from '@famiglio/shared-spells';

/**
 * Options accepted by {@link createIgnores}.
 */
export interface CreateIgnoresOptions {
  /**
   * Folder that holds the `.gitignore` to read. Defaults to `process.cwd()`.
   */
  readonly cwd?: string;
}

/**
 * Builds the global ignore configuration for a given folder.
 * Includes `<cwd>/.gitignore` when present, followed by the shared ignore list
 * from `@famiglio/shared-spells`.
 *
 * @param options - Folder of the `.gitignore`.
 * @returns Flat ESLint ignore configuration entries.
 * @example
 * ```ts
 * // eslint.config.mjs, in the folder of the .gitignore
 * createIgnores({ cwd: import.meta.dirname });
 * ```
 */
export function createIgnores(
  options: CreateIgnoresOptions = {},
): Linter.Config[] {
  const { cwd = process.cwd() } = options;
  const gitignorePath = path.join(cwd, '.gitignore');
  const entries: Linter.Config[] = [];

  if (existsSync(gitignorePath)) {
    entries.push(
      includeIgnoreFile(gitignorePath, {
        gitignoreResolution: true,
        name: 'famiglio/gitignore',
      }),
    );
  }

  // Skip dependencies, build output and generated files, using the shared
  // list from @famiglio/shared-spells. An ignores-only object applies to the
  // whole project, wherever it sits in the array.
  entries.push(globalIgnores([...sharedIgnores.all], 'famiglio/ignores'));

  return defineConfig(entries);
}
