/**
 * @file Famiglio's recommended Commitlint configuration.
 * @see {@link https://commitlint.js.org/reference/configuration.html | Commitlint configuration documentation}
 */

import type { UserConfig } from '@commitlint/types';

import { prompt } from './prompt.js';
import { rules } from './rules.js';

/**
 * Shareable Commitlint configuration preset enforcing conventional commits.
 */
export const config: UserConfig = {
  extends: ['@commitlint/config-conventional'],
  rules,
  prompt,
};

export default config;
