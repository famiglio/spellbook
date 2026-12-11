/**
 * @file Primary entry point for `@famiglio/cspell-config`.
 */

export {
  configs,
  type CSpellConfig,
  polyglot,
  recommended,
  recommendedDe,
  recommendedEs,
  recommendedFr,
  recommendedIt,
} from './configs/index.js';
export { recommended as default } from './configs/recommended.js';
export {
  DICTIONARIES,
  dictionariesFor,
  GENERAL_DICTIONARIES,
  type ImportedLanguage,
  type Language,
  LANGUAGE_DICTIONARIES,
  LANGUAGE_IMPORTS,
  NATURAL_LANGUAGE_DICTIONARIES,
  OTHER_DICTIONARIES,
  PROGRAMMING_DICTIONARIES,
  words,
} from './data/index.js';
export { defineConfig, type DefineConfigOptions } from './utils/index.js';
