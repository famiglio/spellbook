/**
 * @file Recommended `@famiglio` spellbook CSpell configuration for English and
 * Italian.
 */

import type { CSpellSettings } from '@cspell/cspell-types';

import { defineConfig } from '../utils/define-config.js';

/**
 * CSpell configuration for English and Italian.
 * Checks both languages with the programming dictionaries and the curated
 * custom words, and ignores the shared spellbook paths and the files that
 * Git ignores.
 */
export const recommendedIt: CSpellSettings = defineConfig({
  name: 'recommended-it',
  description: 'CSpell configuration for English and Italian',
  languages: ['en', 'it'],
});

export default recommendedIt;
