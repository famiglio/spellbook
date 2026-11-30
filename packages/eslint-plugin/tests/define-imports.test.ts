/**
 * @file Tests for the `simple-import-sort` group builder.
 */

import { describe, expect, it } from 'vitest';

import { imports } from '@famiglio/shared-spells/imports';

import { defineImports } from '../src/lib/define-imports.js';

describe('@famiglio/eslint-plugin (defineImports)', () => {
  it('anchors package names at the start of the import path', () => {
    expect(defineImports(['react', 'react-dom'])).toEqual([
      ['^react', '^react-dom'],
    ]);
  });

  it('accepts a single package name as a group', () => {
    expect(defineImports('vitest')).toEqual([['^vitest']]);
  });

  it('keeps patterns that are already regexes', () => {
    expect(defineImports([String.raw`^\u0000`, '^@/'])).toEqual([
      [String.raw`^\u0000`, '^@/'],
    ]);
  });

  it('matches the `node:` prefix', () => {
    expect(defineImports(['node:'])).toEqual([['^node:']]);
  });

  it('turns relative paths into one relative import regex', () => {
    expect(defineImports(['../', './'])).toEqual([[String.raw`^\.?\.\/`]]);
  });

  it('expands the third-party placeholder', () => {
    expect(defineImports('<THIRD_PARTY_MODULES>')).toEqual([
      ['^[a-z]', String.raw`^@\w`],
    ]);
  });

  it('skips empty, missing and empty-string groups', () => {
    expect(
      defineImports([], undefined, null, '', ['', 'zod'], imports.separator),
    ).toEqual([['^zod']]);
  });

  it('accepts the groups as one nested array', () => {
    expect(defineImports([['a'], ['b']])).toEqual([['^a'], ['^b']]);
  });

  it('builds one group for each shared import group', () => {
    const groups = defineImports(
      imports.builtinModules,
      imports.thirdParty,
      imports.relative,
    );

    expect(groups).toHaveLength(3);
    expect(groups[0]).toContain('^node:');
    expect(groups[2]).toEqual([String.raw`^\.?\.\/`]);
  });
});
