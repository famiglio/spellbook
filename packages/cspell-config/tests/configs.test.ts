/**
 * @file Tests for the CSpell configurations.
 */

import { describe, expect, it } from 'vitest';

import { ignores } from '@famiglio/shared-spells';

import {
  DICTIONARIES,
  GENERAL_DICTIONARIES,
  OTHER_DICTIONARIES,
  PROGRAMMING_DICTIONARIES,
  words,
} from '../src/data/index.js';
import recommendedDefault, {
  polyglot,
  recommended,
  recommendedDe,
  recommendedEs,
  recommendedFr,
  recommendedIt,
} from '../src/index.js';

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

  it('uses the custom words', () => {
    expect(config.words).toBe(words);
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
