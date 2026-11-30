import fsp from 'node:fs/promises';
import path from 'node:path';

import chalk from 'chalk';

import { VUOTO_CONFIG_FILENAME } from '../consts.js';
import { isNodeError } from '../helpers/instance-of-node-error.js';
import {
  clearVuotoConfigCache,
  loadVuotoConfig,
} from '../helpers/load-config.js';
import type { InitConfigOptions } from '../types/index.js';

/* eslint-disable unicorn/prefer-options-parameter -- Preserve the existing public API. */
/**
 * Result returned by initConfig.
 */
export interface InitConfigResult {
  /**
  Whether a new file was created.
  */
  created: boolean;
  /**
  Full path to the resolved configuration file.
  */
  path: string;
}

/**
 * Content of a new `.config/vuoto.yml` file. The first line points editors with
 * the YAML language server to the schema of the installed package.
 */
const DEFAULT_VUOTO_CONFIG_TEMPLATE = `# yaml-language-server: $schema=../node_modules/@famiglio/vuoto/schemas/vuoto.schema.json
ignore: []
`;

/**
 * Initialize a Vuoto YAML config file, `.config/vuoto.yml`, in the target directory.
 * @param cwd Current working directory (defaults to process.cwd()).
 * @param options Configuration options.
 * @returns Object indicating if created and file path.
 * @example
 * ```ts
 * await initConfig();
 * ```
 */
export async function initConfig(
  cwd: string = process.cwd(),
  options: InitConfigOptions = {},
): Promise<InitConfigResult> {
  const targetPath = path.join(cwd, VUOTO_CONFIG_FILENAME);
  const { silent = false, force = false } = options;
  const existingConfig = await loadVuotoConfig(cwd);

  let hasTarget = false;
  try {
    await fsp.access(targetPath);
    hasTarget = true;
  } catch (error) {
    if (!isNodeError(error) || error.code !== 'ENOENT') {
      throw error;
    }
  }

  if (!force && (existingConfig || hasTarget)) {
    const existingPath = existingConfig?.filepath ?? targetPath;
    if (!silent) {
      console.log(
        chalk.yellow('ℹ'),
        `Vuoto config already exists at ${chalk.dim(existingPath)}`,
      );
    }
    return { created: false, path: existingPath };
  }

  await fsp.mkdir(path.dirname(targetPath), { recursive: true });
  await fsp.writeFile(targetPath, DEFAULT_VUOTO_CONFIG_TEMPLATE, 'utf8');
  clearVuotoConfigCache();

  if (!silent) {
    console.log(
      chalk.greenBright('✨ Created'),
      chalk.cyanBright(VUOTO_CONFIG_FILENAME),
      chalk.dim(`at ${targetPath}`),
    );
  }

  return { created: true, path: targetPath };
}
/* eslint-enable unicorn/prefer-options-parameter */
