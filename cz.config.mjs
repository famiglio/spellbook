/**
 * @file czg commit prompt configuration for this project.
 * @see {@link https://cz-git.qbb.sh/config/ | czg cli config documentation}
 *
 * Loads `@famiglio/cz-config` and enables `useEmoji` for this repository.
 * Without `cz.config.mjs`, `czg` still runs using its defaults and
 * `commitlint.config.mjs` rules, without the `@famiglio/cz-config` preset.
 */

import { definePrompt } from 'czg';
import { config } from '@famiglio/cz-config';

/**
 * @type {import('czg').CommitizenGitOptions}
 */
export default definePrompt({
  ...config,
  useEmoji: true,
});
