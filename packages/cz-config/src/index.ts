/**
 * @file Main entry point for `@famiglio/cz-config`.
 * Exports the czg interactive prompt configuration.
 */

import type { CommitizenGitOptions } from 'czg';
import { createWorkspaceScopes } from '@famiglio/shared-spells/workspace-scopes';

import { createPrompt, prompt } from './prompt.js';

/**
 * Options accepted by {@link createConfig}.
 */
export interface CreateConfigOptions {
  /**
   * Scopes to offer next to `release` and the workspace package names, such
   * as `docs` or `deps`.
   */
  readonly scopes?: readonly string[];
  /**
   * Directory inside the workspace whose packages become scopes. Defaults to
   * `process.cwd()`.
   */
  readonly cwd?: string;
}

/**
 * Builds the czg configuration, with extra scopes or for another workspace
 * folder.
 *
 * When no workspace package is found, a custom scope can be typed.
 *
 * @param options - Extra scopes and the workspace folder.
 * @returns The czg configuration.
 * @example
 * ```ts
 * // cz.config.mjs
 * import { createConfig } from '@famiglio/cz-config';
 *
 * export default createConfig({ scopes: ['docs', 'deps'] });
 * ```
 */
export function createConfig(
  options: CreateConfigOptions = {},
): CommitizenGitOptions {
  return createPrompt(
    createWorkspaceScopes({
      ...(options.cwd !== undefined && { cwd: options.cwd }),
      ...(options.scopes !== undefined && { extraScopes: options.scopes }),
    }),
  );
}

/**
 * Shareable czg interactive prompt configuration preset.
 * @see {@link https://cz-git.qbb.sh/config/ | czg cli config documentation}
 */
export const config: CommitizenGitOptions = prompt;

export { createPrompt, prompt, THEME_COLOR_CODE } from './prompt.js';

export default config;
