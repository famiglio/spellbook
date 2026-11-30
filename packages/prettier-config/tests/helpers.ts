/**
 * @file Helpers that format files with a configuration, as the Prettier
 * command line does.
 */

import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import { type Config, format, resolveConfig } from 'prettier';

/**
 * Folder for temporary projects, inside `node_modules` so that Prettier finds
 * the plugins of the package.
 */
const CACHE = path.join(process.cwd(), 'node_modules', '.cache');

/**
 * A temporary project with a Prettier configuration.
 */
export interface Project {
  /**
   * Formats a file of the project: the configuration, with its overrides, is
   * resolved for the file path.
   *
   * @param source - Text to format.
   * @param file - File path, relative to the project.
   * @returns The formatted text.
   */
  readonly format: (source: string, file: string) => Promise<string>;
  /**
   * Deletes the project.
   */
  readonly remove: () => void;
}

/**
 * Creates a temporary project whose `.prettierrc.json` is a configuration.
 *
 * @param config - Configuration to write as `.prettierrc.json`.
 * @returns Functions to format files in the project and to delete it.
 */
export function createProject(config: Config): Project {
  mkdirSync(CACHE, { recursive: true });
  const folder = mkdtempSync(path.join(CACHE, 'prettier-config-'));
  writeFileSync(path.join(folder, '.prettierrc.json'), JSON.stringify(config));

  return {
    format: async (source, file) => {
      const filepath = path.join(folder, file);
      const options = await resolveConfig(filepath);
      return format(source, { ...options, filepath });
    },
    remove: () => {
      rmSync(folder, { recursive: true, force: true });
    },
  };
}
