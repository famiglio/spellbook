import path from 'node:path';

import { cosmiconfig, getDefaultSearchPlaces } from 'cosmiconfig';
import { parse as parseJsonc, type ParseError } from 'jsonc-parser';
import { parse as parseToml } from 'smol-toml';

import { isNodeError } from './instance-of-node-error.js';

/**
 * Extensions of the default `.config/vuoto.*` config files, in search order.
 */
const configExtensions = [
  'json',
  'jsonc',
  'yaml',
  'yml',
  'js',
  'cjs',
  'mjs',
  'toml',
];

/**
 * Places where Vuoto looks for its config, in order, relative to the working
 * directory. The first file found wins:
 *
 * 1. `.config/vuoto.{json,jsonc,yaml,yml,js,cjs,mjs,toml}`, the default place.
 * 2. The cosmiconfig default places: the `vuoto` key of `package.json`,
 * `.vuotorc`, `.vuotorc.*`, `.config/vuotorc*` and `vuoto.config.{js,ts,cjs,mjs}`.
 * 3. `vuoto.config.{json,jsonc,yaml,yml,toml}`, so that existing configs keep
 * working.
 */
export const VUOTO_CONFIG_SEARCH_PLACES: string[] = [
  ...new Set([
    ...configExtensions.map((extension) => `.config/vuoto.${extension}`),
    ...getDefaultSearchPlaces('vuoto'),
    ...configExtensions.map((extension) => `vuoto.config.${extension}`),
  ]),
];

const explorer = cosmiconfig('vuoto', {
  searchStrategy: 'none',
  searchPlaces: VUOTO_CONFIG_SEARCH_PLACES,
  loaders: {
    '.jsonc': (filepath, content) => {
      const errors: ParseError[] = [];
      const config = parseJsonc(content, errors, { allowTrailingComma: true });

      if (errors.length > 0) {
        throw new SyntaxError(
          `Invalid JSONC in ${filepath} at offset ${errors[0]?.offset ?? 0}.`,
        );
      }

      return config;
    },
    '.toml': (_filepath, content) => parseToml(content),
  },
});

/**
 * Clear the cached config searches and loads, so that the next load reads the
 * files on disk again. Call it after a config file is created or changed.
 */
export function clearVuotoConfigCache(): void {
  explorer.clearCaches();
}

export interface LoadedVuotoConfig {
  filepath: string;
  ignore: string[];
  /**
   * Whether to read ignore patterns from `.gitignore`. Undefined when the
   * config file does not set it.
   */
  useGitIgnore?: boolean | undefined;
}

export interface LoadVuotoConfigOptions {
  /**
   * Path of the config file to load, absolute or relative to `cwd`. When it
   * is set, Vuoto loads this file and does not search for one.
   */
  configPath?: string | undefined;
}

/**
 * Load the config file at a given path, with a clear error when it is missing.
 * @param filepath Absolute path of the config file.
 * @returns The cosmiconfig result.
 */
async function loadConfigFile(
  filepath: string,
): ReturnType<typeof explorer.load> {
  try {
    return await explorer.load(filepath);
  } catch (error) {
    if (isNodeError(error) && error.code === 'ENOENT') {
      throw new Error(`Vuoto config file not found: ${filepath}`, {
        cause: error,
      });
    }
    throw error;
  }
}

/**
 * Load and validate the Vuoto config file.
 * @param cwd Directory to search for Vuoto configuration.
 * @param options Load a given config file instead of searching for one.
 * @returns The config file path and ignore patterns, or null if no config exists.
 * @example
 * ```ts
 * const config = await loadVuotoConfig(process.cwd(), {
 *   configPath: 'configs/vuoto.json',
 * });
 * ```
 */
export async function loadVuotoConfig(
  cwd: string,
  options: LoadVuotoConfigOptions = {},
): Promise<LoadedVuotoConfig | null> {
  const result = options.configPath
    ? await loadConfigFile(path.resolve(cwd, options.configPath))
    : await explorer.search(cwd);

  if (!result) {
    return null;
  }

  if (
    typeof result.config !== 'object' ||
    result.config === null ||
    Array.isArray(result.config)
  ) {
    throw new TypeError(
      `Vuoto config at ${result.filepath} must export an object.`,
    );
  }

  const { ignore, useGitIgnore } = result.config as Record<string, unknown>;

  if (useGitIgnore !== undefined && typeof useGitIgnore !== 'boolean') {
    throw new TypeError(
      `The "useGitIgnore" property in ${result.filepath} must be a boolean.`,
    );
  }

  const loaded: LoadedVuotoConfig = {
    filepath: result.filepath,
    ignore: [],
    ...(useGitIgnore !== undefined && { useGitIgnore }),
  };

  if (ignore === undefined) {
    return loaded;
  }

  if (
    !Array.isArray(ignore) ||
    !ignore.every((pattern): pattern is string => typeof pattern === 'string')
  ) {
    throw new TypeError(
      `The "ignore" property in ${result.filepath} must be an array of strings.`,
    );
  }

  return { ...loaded, ignore: [...ignore] };
}

/**
 * Load ignore paths from the discovered Vuoto configuration file.
 * @param cwd Directory to search for Vuoto configuration.
 * @param options Load a given config file instead of searching for one.
 * @returns Configured ignore patterns, or an empty array if no config exists.
 */
export async function loadVuotoIgnore(
  cwd: string,
  options: LoadVuotoConfigOptions = {},
): Promise<string[]> {
  const config = await loadVuotoConfig(cwd, options);
  return config?.ignore ?? [];
}
