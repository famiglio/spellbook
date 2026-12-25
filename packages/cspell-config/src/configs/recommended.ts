/**
 * @file Recommended `@famiglio` spellbook CSpell configuration for English.
 */

import type { CSpellSettings } from '@cspell/cspell-types';

import { defineConfig } from '../utils/define-config.js';

/**
 * CSpell configuration for English only.
 * Checks English with the programming dictionaries and the curated custom
 * words, and ignores the shared spellbook paths and the files that Git
 * ignores. For English and one other language, use a
 * `recommended-<language>` configuration.
 */
export const recommended: CSpellSettings = defineConfig({
  name: 'recommended',
  description: 'CSpell configuration for English',
  languages: ['en'],
});

export default recommended;
