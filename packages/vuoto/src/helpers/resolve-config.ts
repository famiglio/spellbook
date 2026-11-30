import { DEFAULT_IGNORES } from '../consts.js';
import { loadVuotoConfig } from './load-config.js';
import { readGitignoreFile } from './read-gitignore-file.js';

export interface ResolveIgnoresOptions {
  /**
   * Whether to include .gitignore rules from the root directory. When it is
   * undefined, the `useGitIgnore` option of the config file decides, and
   * then the default, `true`.
   */
  includeGitignore?: boolean | undefined;
  /**
   * Path of the config file to load instead of searching for one.
   */
  configPath?: string | undefined;
}

/**
 * Merge built-in ignores with Vuoto config and optional .gitignore patterns.
 * @param cwd Current working directory.
 * @param options Options to customize ignore resolution.
 * @returns Combined and deduplicated ignore patterns.
 * @example
 * ```ts
 * const patterns = await resolveIgnores(process.cwd());
 * ```
 */
export async function resolveIgnores(
  cwd: string,
  options?: ResolveIgnoresOptions,
): Promise<string[]> {
  const config = await loadVuotoConfig(cwd, {
    configPath: options?.configPath,
  });
  const userPatterns = config?.ignore ?? [];
  const useGitIgnore =
    options?.includeGitignore ?? config?.useGitIgnore ?? true;
  const gitignorePatterns = useGitIgnore ? await readGitignoreFile(cwd) : [];

  return [
    ...new Set([...DEFAULT_IGNORES, ...gitignorePatterns, ...userPatterns]),
  ];
}
