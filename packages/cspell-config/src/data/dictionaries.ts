/**
 * @file Featured dictionary definitions and categories for CSpell.
 */

import type { Language } from './language-dictionaries.js';

/**
 * Natural language dictionaries of each supported language.
 */
export const NATURAL_LANGUAGE_DICTIONARIES: Readonly<
  Record<Language, readonly string[]>
> = {
  en: ['en-gb', 'en_US'],
  es: ['es-es'],
  it: ['it-it'],
  fr: ['fr-fr'],
  de: ['de-de'],
};

/**
 * General technical dictionaries enabled in every configuration.
 */
export const GENERAL_DICTIONARIES = [
  'companies',
  'softwareTerms',
  'misc',
] as const;

/**
 * Programming languages, runtimes, and framework dictionaries enabled by default.
 */
export const PROGRAMMING_DICTIONARIES = [
  'typescript',
  'node',
  'php',
  'go',
  'python',
  'powershell',
  'html',
  'css',
  'csharp',
  'latex',
  'bash',
  'rust',
] as const;

/**
 * Specialized utility dictionaries (fonts, file types, package ecosystems).
 */
export const OTHER_DICTIONARIES = ['fonts', 'fileTypes', 'npm'] as const;

/**
 * Dictionaries of a configuration that checks the given languages: their
 * natural language dictionaries, then the technical ones.
 *
 * @param languages - Languages to check.
 * @returns Names of the dictionaries to enable.
 */
export function dictionariesFor(languages: readonly Language[]): string[] {
  return [
    ...languages.flatMap((language) => NATURAL_LANGUAGE_DICTIONARIES[language]),
    ...GENERAL_DICTIONARIES,
    ...PROGRAMMING_DICTIONARIES,
    ...OTHER_DICTIONARIES,
  ];
}

/**
 * Every dictionary, for all supported languages.
 */
export const DICTIONARIES: string[] = dictionariesFor([
  'en',
  'es',
  'it',
  'fr',
  'de',
]);

/**
 * Alias for {@link DICTIONARIES}.
 */
export const dictionaries: string[] = DICTIONARIES;

export default DICTIONARIES;
