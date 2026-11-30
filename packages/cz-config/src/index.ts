/**
 * @file Main entry point for `@famiglio/cz-config`.
 * Exports the czg interactive prompt configuration.
 */

import type { CommitizenGitOptions } from 'czg';

import { prompt } from './prompt.js';

/**
 * Shareable czg interactive prompt configuration preset.
 */
export const config: CommitizenGitOptions = prompt;

export default config;
