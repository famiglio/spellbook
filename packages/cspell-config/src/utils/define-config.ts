/**
 * @file Factory of the CSpell configurations of the package: every
 * configuration shares the same settings and differs only in its languages.
 */

import type { CSpellSettings } from '@cspell/cspell-types';
import { ignores } from '@famiglio/shared-spells';

import { dictionariesFor } from '../data/dictionaries.js';
import {
  type ImportedLanguage,
  type Language,
  LANGUAGE_IMPORTS,
} from '../data/language-dictionaries.js';
import { words } from '../data/words.js';

/**
 * Options of {@link defineConfig}.
 */
export interface DefineConfigOptions {
  /**
   * Configuration name, without the `famiglio-cspell-` prefix and the
   * `-config` suffix.
   *
   * @example 'recommended-it'
   */
  readonly name: string;
  /**
   * One-line description of the configuration, shown by CSpell.
   */
  readonly description: string;
  /**
   * Languages to check, as CSpell locale codes. English must come first,
   * because every configuration checks it; the other languages bring their
   * dictionary packages.
   *
   * @example ['en', 'it']
   */
  readonly languages: readonly ['en', ...ImportedLanguage[]];
}

/**
 * Builds a CSpell configuration that checks the given languages with the
 * shared dictionaries, custom words and ignores.
 *
 * The configuration imports the dictionary package of each language other
 * than English, enables the natural language dictionaries of every language
 * and the technical ones, and turns off case sensitivity, which the Spanish,
 * French and German dictionaries turn on.
 *
 * @param options - Name, description and languages of the configuration.
 * @returns The CSpell configuration.
 * @example
 * ```ts
 * export const recommendedIt = defineConfig({
 *   name: 'recommended-it',
 *   description: 'CSpell configuration for English and Italian',
 *   languages: ['en', 'it'],
 * });
 * ```
 */
export function defineConfig(options: DefineConfigOptions): CSpellSettings {
  const { name, description, languages } = options;
  // Languages whose dictionaries are separate packages, to import by path.
  const imported = languages.filter(
    (language: Language): language is ImportedLanguage => language !== 'en',
  );

  return {
    version: '0.2',
    name: `famiglio-cspell-${name}-config`,
    description,
    enabled: true,
    enableGlobDot: true,
    import: imported.map((language) => LANGUAGE_IMPORTS[language]),
    language: languages.join(','),
    // The Spanish, French and German dictionaries turn on case sensitivity for
    // every file, which rejects lowercase names such as `nginx` in code. These
    // settings apply after the imported ones, so they turn it off again.
    languageSettings: [{ languageId: '*', locale: '*', caseSensitive: false }],
    loadDefaultConfiguration: true,
    ignorePaths: [...ignores.all],
    useGitignore: true,
    allowCompoundWords: true,
    dictionaries: dictionariesFor(languages),
    words: [...words],
  };
}

export default defineConfig;
