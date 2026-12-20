/**
 * @file Famiglio's recommended Commitlint configuration.
 * @see {@link https://commitlint.js.org/reference/configuration.html | Commitlint configuration documentation}
 */

import { createRequire } from 'node:module';

import type { UserConfig } from '@commitlint/types';
import { createWorkspaceScopes } from '@famiglio/shared-spells/workspace-scopes';

import { createPrompt, prompt } from './prompt.js';
import { createRules, rules } from './rules.js';

/**
 * Absolute path of `@commitlint/config-conventional`, which this package
 * extends. Commitlint resolves `extends` from the project, which cannot see
 * our dependencies with pnpm, so the preset is resolved from here.
 */
const CONVENTIONAL_PRESET = createRequire(import.meta.url).resolve(
  '@commitlint/config-conventional',
);

/**
 * Options accepted by {@link createConfig}.
 */
export interface CreateConfigOptions {
  /**
   * Scopes to allow next to `release` and the workspace package names, such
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
 * Builds the Commitlint configuration, with extra scopes or for another
 * workspace folder.
 *
 * When no workspace package is found, `scope-enum` is turned off and any
 * scope is accepted.
 *
 * @param options - Extra scopes and the workspace folder.
 * @returns The Commitlint configuration.
 * @example
 * ```ts
 * // commitlint.config.mjs
 * import { createConfig } from '@famiglio/commitlint-config';
 *
 * export default createConfig({ scopes: ['docs', 'deps'] });
 * ```
 */
export function createConfig(options: CreateConfigOptions = {}): UserConfig {
  const workspaceScopes = createWorkspaceScopes({
    ...(options.cwd !== undefined && { cwd: options.cwd }),
    ...(options.scopes !== undefined && { extraScopes: options.scopes }),
  });

  return {
    extends: [CONVENTIONAL_PRESET],
    rules: createRules(workspaceScopes),
    prompt: createPrompt(workspaceScopes),
  };
}

/**
 * Shareable Commitlint configuration preset enforcing conventional commits,
 * for the workspace of the current working directory.
 */
export const config: UserConfig = {
  extends: [CONVENTIONAL_PRESET],
  rules,
  prompt,
};

export default config;
