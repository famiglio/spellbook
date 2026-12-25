/**
 * @file Recommended `@famiglio` spellbook CSpell configuration for English and
 * German.
 */

import type { CSpellSettings } from '@cspell/cspell-types';

import { defineConfig } from '../utils/define-config.js';

/**
 * CSpell configuration for English and German.
 * Checks both languages with the programming dictionaries and the curated
 * custom words, and ignores the shared spellbook paths and the files that
 * Git ignores.
 */
export const recommendedDe: CSpellSettings = defineConfig({
  name: 'recommended-de',
  description: 'CSpell configuration for English and German',
  languages: ['en', 'de'],
});

export default recommendedDe;
