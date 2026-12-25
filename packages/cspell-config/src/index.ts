/**
 * @file Primary entry point for `@famiglio/cspell-config`.
 */

export { configs, type CSpellConfig } from './configs/index.js';
export { polyglot } from './configs/polyglot.js';
export { recommended } from './configs/recommended.js';
export { recommended as default } from './configs/recommended.js';
export { recommendedDe } from './configs/recommended-de.js';
export { recommendedEs } from './configs/recommended-es.js';
export { recommendedFr } from './configs/recommended-fr.js';
export { recommendedIt } from './configs/recommended-it.js';
export {
  DICTIONARIES,
  dictionariesFor,
  GENERAL_DICTIONARIES,
  NATURAL_LANGUAGE_DICTIONARIES,
  OTHER_DICTIONARIES,
  PROGRAMMING_DICTIONARIES,
} from './data/dictionaries.js';
export {
  type ImportedLanguage,
  type Language,
  LANGUAGE_DICTIONARIES,
  LANGUAGE_IMPORTS,
} from './data/language-dictionaries.js';
export { words } from './data/words.js';
export {
  defineConfig,
  type DefineConfigOptions,
} from './utils/define-config.js';
