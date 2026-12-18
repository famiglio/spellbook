/**
 * @file Internal helper for building global ignore flat ESLint config entries.
 */

import { existsSync } from 'node:fs';
import path from 'node:path';

import type { Linter } from 'eslint';
import { defineConfig, globalIgnores, includeIgnoreFile } from 'eslint/config';
import { ignores as sharedIgnores } from '@famiglio/shared-spells';

/**
 * Builds the global ignore configuration for a given working directory.
 * Includes `<cwd>/.gitignore` when present, followed by the shared ignore list
 * from `@famiglio/shared-spells`.
 *
 * @param cwd - Directory used to resolve `.gitignore`. Defaults to `process.cwd()`.
 * @returns Flat ESLint ignore configuration entries.
 */
export function createIgnores(cwd: string = process.cwd()): Linter.Config[] {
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
