/**
 * @file Tests for the CSpell configurations.
 */

import { describe, expect, it } from 'vitest';

import { ignores } from '@famiglio/shared-spells';

import { configs as configsFromSubpath } from '../src/configs/index.js';
import {
  DICTIONARIES,
  dictionariesFor as dataDictionariesFor,
  GENERAL_DICTIONARIES,
  LANGUAGE_DICTIONARIES,
  LANGUAGE_IMPORTS,
  NATURAL_LANGUAGE_DICTIONARIES,
  OTHER_DICTIONARIES,
  PROGRAMMING_DICTIONARIES,
  words,
} from '../src/data/index.js';
import recommendedDefault, {
  configs,
  defineConfig,
  DICTIONARIES as rootDictionaries,
  dictionariesFor,
  GENERAL_DICTIONARIES as rootGeneralDictionaries,
  LANGUAGE_DICTIONARIES as rootLanguageDictionaries,
  LANGUAGE_IMPORTS as rootLanguageImports,
  NATURAL_LANGUAGE_DICTIONARIES as rootNaturalLanguageDictionaries,
  OTHER_DICTIONARIES as rootOtherDictionaries,
  polyglot,
  PROGRAMMING_DICTIONARIES as rootProgrammingDictionaries,
  recommended,
  recommendedDe,
  recommendedEs,
  recommendedFr,
  recommendedIt,
  words as rootWords,
} from '../src/index.js';
import { defineConfig as utilsDefineConfig } from '../src/utils/index.js';

/**
 * Pattern of the path of an imported language dictionary.
 *
 * @param dictionary - Dictionary name, such as `it-it`.
 * @returns A matcher for its absolute `cspell-ext.json` path.
 */
const importOf = (dictionary: string): unknown =>
  expect.stringMatching(
    new RegExp(String.raw`dict-${dictionary}[\\/]cspell-ext\.json$`),
  );

/**
 * Technical dictionaries shared by every configuration.
 */
const TECHNICAL = [
  ...GENERAL_DICTIONARIES,
  ...PROGRAMMING_DICTIONARIES,
  ...OTHER_DICTIONARIES,
];

const BILINGUAL = [
  { config: recommendedIt, code: 'it', dictionary: 'it-it' },
  { config: recommendedEs, code: 'es', dictionary: 'es-es' },
  { config: recommendedFr, code: 'fr', dictionary: 'fr-fr' },
  { config: recommendedDe, code: 'de', dictionary: 'de-de' },
] as const;

describe('@famiglio/cspell-config (configs registry)', () => {
  it('exports all configurations from the root and configs subpath', () => {
    expect(configs).toBe(configsFromSubpath);
    expect(Object.keys(configs)).toEqual([
      'recommended',
      'recommended-de',
      'recommended-es',
      'recommended-fr',
      'recommended-it',
      'polyglot',
    ]);
    expect(configs.recommended).toBe(recommended);
    expect(configs['recommended-de']).toBe(recommendedDe);
    expect(configs['recommended-es']).toBe(recommendedEs);
    expect(configs['recommended-fr']).toBe(recommendedFr);
    expect(configs['recommended-it']).toBe(recommendedIt);
    expect(configs.polyglot).toBe(polyglot);
  });

  it('matches each configuration name to its key', () => {
    for (const [key, config] of Object.entries(configs)) {
      expect(config.name).toBe(`famiglio-cspell-${key}-config`);
    }
  });
});

describe('@famiglio/cspell-config (polyglot)', () => {
  it('checks English, Spanish, Italian, French and German', () => {
    expect(polyglot.language).toBe('en,es,it,fr,de');
    expect(polyglot.import).toEqual(
      ['es-es', 'it-it', 'fr-fr', 'de-de'].map((name) => importOf(name)),
    );
  });

  it('enables every dictionary', () => {
    expect(polyglot.dictionaries).toEqual(DICTIONARIES);
    expect(DICTIONARIES).toEqual([
      'en-gb',
      'en_US',
      'es-es',
      'it-it',
      'fr-fr',
      'de-de',
      ...TECHNICAL,
    ]);
    expect(new Set(DICTIONARIES).size).toBe(DICTIONARIES.length);
  });
});

describe('@famiglio/cspell-config (recommended)', () => {
  it('is the default export', () => {
    expect(recommendedDefault).toBe(recommended);
  });

  it('checks English only', () => {
    expect(recommended.name).toBe('famiglio-cspell-recommended-config');
    expect(recommended.language).toBe('en');
    expect(recommended.import).toEqual([]);
  });

  it('enables the English and the technical dictionaries', () => {
    expect(recommended.dictionaries).toEqual(['en-gb', 'en_US', ...TECHNICAL]);
  });
});

describe.each(BILINGUAL)(
  '@famiglio/cspell-config (recommended-$code)',
  ({ config, code, dictionary }) => {
    it(`checks English and ${code} only`, () => {
      expect(config.name).toBe(`famiglio-cspell-recommended-${code}-config`);
      expect(config.language).toBe(`en,${code}`);
      expect(config.import).toEqual([importOf(dictionary)]);
    });

    it('enables the English, the language and the technical dictionaries', () => {
      expect(config.dictionaries).toEqual([
        'en-gb',
        'en_US',
        dictionary,
        ...TECHNICAL,
      ]);
    });
  },
);

describe.each([
  polyglot,
  recommended,
  ...BILINGUAL.map(({ config }) => config),
])('@famiglio/cspell-config (shared settings of $name)', (config) => {
  it('enables the programming dictionaries', () => {
    expect(config.dictionaries).toEqual(
      expect.arrayContaining(['typescript', 'node', 'python', 'rust', 'bash']),
    );
  });

  it('ignores case in every language', () => {
    expect(config.languageSettings).toEqual([
      { languageId: '*', locale: '*', caseSensitive: false },
    ]);
  });

  it('ignores the shared ignore patterns and the files that Git ignores', () => {
    expect(config.ignorePaths).toEqual([...ignores.all]);
    expect(config.useGitignore).toBe(true);
  });

  it('checks dotfiles', () => {
    expect(config.enableGlobDot).toBe(true);
  });

  it('uses the custom words as an isolated copy', () => {
    expect(config.words).toEqual(words);
    expect(config.words).not.toBe(words);
  });
});

describe('@famiglio/cspell-config (words)', () => {
  it('is sorted, lowercase and without duplicates', () => {
    expect(words).toEqual(words.toSorted((a, b) => a.localeCompare(b)));
    expect(words.every((word) => word === word.toLowerCase())).toBe(true);
    expect(new Set(words).size).toBe(words.length);
  });

  it('includes the words of the starter files', () => {
    expect(words).toEqual(
      expect.arrayContaining([
        'amannn',
        'drpx',
        'jscoverage',
        'pkgs',
        'rhysd',
        'wscript',
      ]),
    );
  });
});

describe('@famiglio/cspell-config (public exports & utilities)', () => {
  it('re-exports data and utilities from the root entry point', () => {
    expect(rootDictionaries).toBe(DICTIONARIES);
    expect(dictionariesFor).toBe(dataDictionariesFor);
    expect(rootGeneralDictionaries).toBe(GENERAL_DICTIONARIES);
    expect(rootLanguageDictionaries).toBe(LANGUAGE_DICTIONARIES);
    expect(rootLanguageImports).toBe(LANGUAGE_IMPORTS);
    expect(rootNaturalLanguageDictionaries).toBe(NATURAL_LANGUAGE_DICTIONARIES);
    expect(rootOtherDictionaries).toBe(OTHER_DICTIONARIES);
    expect(rootProgrammingDictionaries).toBe(PROGRAMMING_DICTIONARIES);
    expect(rootWords).toBe(words);
    expect(defineConfig).toBe(utilsDefineConfig);
  });

  it('builds natural-language and technical dictionaries with dictionariesFor', () => {
    expect(dictionariesFor(['en', 'it'])).toEqual([
      'en-gb',
      'en_US',
      'it-it',
      ...TECHNICAL,
    ]);
  });

  it('creates an isolated configuration with defineConfig', () => {
    const custom = defineConfig({
      name: 'custom-es-it',
      description: 'Custom English, Spanish and Italian config',
      languages: ['en', 'es', 'it'],
    });
    expect(custom.name).toBe('famiglio-cspell-custom-es-it-config');
    expect(custom.language).toBe('en,es,it');
    expect(custom.import).toEqual([importOf('es-es'), importOf('it-it')]);
    expect(custom.dictionaries).toEqual([
      'en-gb',
      'en_US',
      'es-es',
      'it-it',
      ...TECHNICAL,
    ]);
    expect(custom.words).toEqual(words);
    expect(custom.words).not.toBe(words);
    expect(custom.ignorePaths).toEqual([...ignores.all]);
    expect(custom.ignorePaths).not.toBe(ignores.all);
  });
});
