/**
 * @file Languages supported by the configurations, and the paths of the
 * CSpell language dictionaries that CSpell does not ship.
 */

import { createRequire } from 'node:module';

/**
 * Languages the configurations can check, as CSpell locale codes.
 */
export type Language = 'en' | 'es' | 'it' | 'fr' | 'de';

/**
 * Languages whose dictionaries are separate packages. CSpell ships only the
 * English ones.
 */
export type ImportedLanguage = Exclude<Language, 'en'>;

/**
 * Resolves packages from this package, not from the project that uses the
 * configuration: with pnpm, that project cannot see our dependencies.
 */
const require = createRequire(import.meta.url);

/**
 * Absolute path of the `cspell-ext.json` of each imported language, for the
 * `import` setting.
 */
export const LANGUAGE_IMPORTS: Readonly<Record<ImportedLanguage, string>> = {
  es: require.resolve('@cspell/dict-es-es/cspell-ext.json'),
  it: require.resolve('@cspell/dict-it-it/cspell-ext.json'),
  fr: require.resolve('@cspell/dict-fr-fr/cspell-ext.json'),
  de: require.resolve('@cspell/dict-de-de/cspell-ext.json'),
};

/**
 * Paths of every imported language dictionary.
 */
export const LANGUAGE_DICTIONARIES: readonly string[] =
  Object.values(LANGUAGE_IMPORTS);

export default LANGUAGE_DICTIONARIES;
