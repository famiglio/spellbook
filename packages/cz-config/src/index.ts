/**
 * @file Main entry point for `@famiglio/cz-config`.
 * Exports the czg interactive prompt configuration.
 */

import type { CommitizenGitOptions } from 'czg';

import { prompt } from './prompt.js';

/**
 * Shareable czg interactive prompt configuration preset.
 * @see {@link https://cz-git.qbb.sh/config/ | czg cli config documentation}
 */
export const config: CommitizenGitOptions = prompt;

export { prompt, THEME_COLOR_CODE } from './prompt.js';

export default config;
