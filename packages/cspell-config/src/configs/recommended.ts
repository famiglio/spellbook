/**
 * @file Recommended `@famiglio` spellbook CSpell configuration.
 */

import type { CSpellSettings } from '@cspell/cspell-types';
import { ignores } from '@famiglio/shared-spells';

import { DICTIONARIES } from '../dictionaries.js';
import { words } from '../words.js';

/**
 * Recommended CSpell configuration.
 * Enables the multilingual and programming dictionaries, the curated custom
 * words and ignores the shared spellbook paths and the files that Git
 * ignores.
 */
export const recommended: CSpellSettings = {
  version: '0.2',
  name: 'famiglio-cspell-recommended-config',
  description: 'Recommended CSpell configuration preset',
  enabled: true,
  enableGlobDot: true,
  language: 'en,es,it,fr,de',
  loadDefaultConfiguration: true,
  ignorePaths: [...ignores.all],
  useGitignore: true,
  allowCompoundWords: true,
  dictionaries: DICTIONARIES,
  words,
};

export default recommended;
