/**
 * @file Polyglot `@famiglio` spellbook CSpell configuration: English, Spanish,
 * Italian, French and German.
 */

import type { CSpellSettings } from '@cspell/cspell-types';

import { defineConfig } from '../utils/define-config.js';

/**
 * Polyglot CSpell configuration.
 * Checks English, Spanish, Italian, French and German with the programming
 * dictionaries and the curated custom words, and ignores the shared
 * spellbook paths and the files that Git ignores. For a project in English
 * and one other language, use a `recommended-<language>` configuration.
 */
export const polyglot: CSpellSettings = defineConfig({
  name: 'polyglot',
  description:
    'CSpell configuration for English, Spanish, Italian, French and German',
  languages: ['en', 'es', 'it', 'fr', 'de'],
});

export default polyglot;
