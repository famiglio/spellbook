/**
 * @file Registry of the CSpell configurations exposed by the package.
 */

import type { CSpellSettings } from '@cspell/cspell-types';

import { polyglot } from './polyglot.js';
import { recommended } from './recommended.js';
import { recommendedDe } from './recommended-de.js';
import { recommendedEs } from './recommended-es.js';
import { recommendedFr } from './recommended-fr.js';
import { recommendedIt } from './recommended-it.js';

/**
 * Names of the CSpell configurations exposed by the package.
 */
export type CSpellConfig =
  | 'recommended'
  | 'recommended-de'
  | 'recommended-es'
  | 'recommended-fr'
  | 'recommended-it'
  | 'polyglot';

/**
 * Dictionary mapping all supported configuration names to their respective CSpell configurations.
 */
export const configs: Record<CSpellConfig, CSpellSettings> = {
  recommended,
  'recommended-de': recommendedDe,
  'recommended-es': recommendedEs,
  'recommended-fr': recommendedFr,
  'recommended-it': recommendedIt,
  polyglot,
};

export { polyglot } from './polyglot.js';
export { recommended } from './recommended.js';
export { recommendedDe } from './recommended-de.js';
export { recommendedEs } from './recommended-es.js';
export { recommendedFr } from './recommended-fr.js';
export { recommendedIt } from './recommended-it.js';
