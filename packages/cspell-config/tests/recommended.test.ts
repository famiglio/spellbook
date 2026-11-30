/**
 * @file Tests for the recommended CSpell configuration.
 */

import { describe, expect, it } from 'vitest';

import { ignores } from '@famiglio/shared-spells';

import recommended from '../src/configs/recommended.js';
import {
  DICTIONARIES,
  GENERAL_DICTIONARIES,
  OTHER_DICTIONARIES,
  PROGRAMMING_DICTIONARIES,
} from '../src/dictionaries.js';
import { words } from '../src/words.js';

describe('@famiglio/cspell-config (recommended)', () => {
  it('checks English, Spanish, Italian, French and German', () => {
    expect(recommended.language).toBe('en,es,it,fr,de');
  });

  it('enables every dictionary', () => {
    expect(recommended.dictionaries).toEqual(DICTIONARIES);
    expect(DICTIONARIES).toEqual([
      ...GENERAL_DICTIONARIES,
      ...PROGRAMMING_DICTIONARIES,
      ...OTHER_DICTIONARIES,
    ]);
    expect(new Set(DICTIONARIES).size).toBe(DICTIONARIES.length);
  });

  it('enables the dictionaries of the supported languages', () => {
    expect(PROGRAMMING_DICTIONARIES).toEqual(
      expect.arrayContaining(['typescript', 'node', 'python', 'rust', 'bash']),
    );
  });

  it('ignores the shared ignore patterns', () => {
    expect(recommended.ignorePaths).toEqual([...ignores.all]);
  });

  it('skips the files that Git ignores', () => {
    expect(recommended.useGitignore).toBe(true);
  });

  it('checks dotfiles', () => {
    expect(recommended.enableGlobDot).toBe(true);
  });
});

describe('@famiglio/cspell-config (words)', () => {
  it('is used by the recommended configuration', () => {
    expect(recommended.words).toBe(words);
  });

  it('is sorted, lowercase and without duplicates', () => {
    expect(words).toEqual(words.toSorted((a, b) => a.localeCompare(b)));
    expect(words.every((word) => word === word.toLowerCase())).toBe(true);
    expect(new Set(words).size).toBe(words.length);
  });
});
