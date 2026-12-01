/**
 * @file Barrel of the data the CSpell configurations are built from:
 * supported languages, dictionaries and custom words.
 */

export {
  DICTIONARIES,
  dictionaries,
  dictionariesFor,
  GENERAL_DICTIONARIES,
  NATURAL_LANGUAGE_DICTIONARIES,
  OTHER_DICTIONARIES,
  PROGRAMMING_DICTIONARIES,
} from './dictionaries.js';
export {
  type ImportedLanguage,
  type Language,
  LANGUAGE_DICTIONARIES,
  LANGUAGE_IMPORTS,
} from './language-dictionaries.js';
export { words } from './words.js';
