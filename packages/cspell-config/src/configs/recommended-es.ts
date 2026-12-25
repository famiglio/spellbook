/**
 * @file Recommended `@famiglio` spellbook CSpell configuration for English and
 * Spanish.
 */

import type { CSpellSettings } from '@cspell/cspell-types';

import { defineConfig } from '../utils/define-config.js';

/**
 * CSpell configuration for English and Spanish.
 * Checks both languages with the programming dictionaries and the curated
 * custom words, and ignores the shared spellbook paths and the files that
 * Git ignores.
 */
export const recommendedEs: CSpellSettings = defineConfig({
  name: 'recommended-es',
  description: 'CSpell configuration for English and Spanish',
  languages: ['en', 'es'],
});

export default recommendedEs;
