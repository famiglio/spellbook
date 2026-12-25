/**
 * @file Recommended `@famiglio` spellbook CSpell configuration for English and
 * French.
 */

import type { CSpellSettings } from '@cspell/cspell-types';

import { defineConfig } from '../utils/define-config.js';

/**
 * CSpell configuration for English and French.
 * Checks both languages with the programming dictionaries and the curated
 * custom words, and ignores the shared spellbook paths and the files that
 * Git ignores.
 */
export const recommendedFr: CSpellSettings = defineConfig({
  name: 'recommended-fr',
  description: 'CSpell configuration for English and French',
  languages: ['en', 'fr'],
});

export default recommendedFr;
