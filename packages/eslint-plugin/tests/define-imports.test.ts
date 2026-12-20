/**
 * @file Tests for the `simple-import-sort` group builder.
 */

import { describe, expect, it } from 'vitest';

import { ESLint, type Linter } from 'eslint';
import simpleImportSort from 'eslint-plugin-simple-import-sort';
import tseslint from 'typescript-eslint';
import { imports } from '@famiglio/shared-spells/imports';

import { javascriptBlock } from '../src/configs/blocks/javascript.js';
import { defineImports } from '../src/lib/define-imports.js';

/**
 * End of a whole package name in the generated regexes.
 */
const END = String.raw`(?=/|\u0000|$)`;

/**
 * The `simple-import-sort/imports` options of the `javascript` config.
 */
const importSortOptions = javascriptBlock
  .map((entry) => entry.rules?.['simple-import-sort/imports'])
  .find((rule) => rule !== undefined);

/**
 * Sorts the imports of a TypeScript sample with the import groups of the
 * `javascript` config, and returns the sources of each group in order.
 *
 * @param code - Import statements, one per line.
 * @returns The import sources, grouped as the blank lines of the fixed code
 * separate them.
 */
async function sortedGroups(code: string): Promise<string[][]> {
  const config: Linter.Config[] = [
    {
      files: ['**/*.ts'],
      languageOptions: { parser: tseslint.parser },
      plugins: { 'simple-import-sort': simpleImportSort },
      rules: { 'simple-import-sort/imports': importSortOptions },
    },
  ];
  const eslint = new ESLint({
    overrideConfigFile: true,
    overrideConfig: config,
    fix: true,
  });
  const [result] = await eslint.lintText(code, { filePath: 'sample.ts' });
  const output = result?.output ?? code;

  return output
    .trim()
    .split(/\n\s*\n/)
    .map((group) =>
      Array.from(group.matchAll(/from '([^']+)'/g), (match) => match[1] ?? ''),
    );
}

/**
 * Finds the group that holds an import source.
 *
 * @param groups - Groups returned by {@link sortedGroups}.
 * @param source - Import source to look for.
 * @returns The sources of that group, sorted.
 */
function groupOf(groups: string[][], source: string): string[] {
  const group = groups.find((sources) => sources.includes(source)) ?? [];
  return group.toSorted((a, b) => a.localeCompare(b));
}

describe('@famiglio/eslint-plugin (defineImports)', () => {
  it('matches whole package names and their subpaths', () => {
    expect(defineImports(['react', 'react-dom'])).toEqual([
      [`^react${END}`, `^react-dom${END}`],
    ]);
  });

  it('accepts a single package name as a group', () => {
    expect(defineImports('vitest')).toEqual([[`^vitest${END}`]]);
  });

  it('keeps patterns that are already regexes', () => {
    expect(defineImports([String.raw`^\u0000`, '^@/'])).toEqual([
      [String.raw`^\u0000`, '^@/'],
    ]);
  });

  it.each([
    ['node:', '^node:'],
    ['expo-', '^expo-'],
    ['@/', '^@/'],
    ['@org/', '^@org/'],
  ])('keeps %s as a prefix', (pattern, regex) => {
    expect(defineImports([pattern])).toEqual([[regex]]);
  });

  it('escapes the regex characters of a package name', () => {
    expect(defineImports(['twin.macro'])).toEqual([
      [String.raw`^twin\.macro` + END],
    ]);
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
    ).toEqual([[`^zod${END}`]]);
  });

  it('accepts the groups as one nested array', () => {
    expect(defineImports([['a'], ['b']])).toEqual([[`^a${END}`], [`^b${END}`]]);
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

describe('@famiglio/eslint-plugin (import groups of the javascript config)', () => {
  it('keeps packages that start with a built-in name out of the built-ins', async () => {
    const groups = await sortedGroups(
      [
        "import fse from 'fs-extra';",
        "import netlify from 'netlify';",
        "import testcontainers from 'testcontainers';",
        "import util from 'util-deprecate';",
        "import fs from 'node:fs';",
        "import fsCallback from 'fs';",
        "import fsPromises from 'fs/promises';",
        "import z from 'zod';",
      ].join('\n'),
    );

    expect(groupOf(groups, 'node:fs')).toEqual([
      'fs',
      'fs/promises',
      'node:fs',
    ]);
    expect(groupOf(groups, 'zod')).toEqual([
      'fs-extra',
      'netlify',
      'testcontainers',
      'util-deprecate',
      'zod',
    ]);
  });

  it('keeps type imports in the group of their package', async () => {
    const groups = await sortedGroups(
      [
        "import { useForm } from 'react-hook-form';",
        "import type { FC } from 'react';",
        "import { useState } from 'react';",
        "import z from 'zod';",
      ].join('\n'),
    );

    expect(groupOf(groups, 'react')).toEqual(['react', 'react']);
    expect(groupOf(groups, 'zod')).toEqual(['react-hook-form', 'zod']);
  });

  it('groups pino with its pino-* packages', async () => {
    const groups = await sortedGroups(
      [
        "import z from 'zod';",
        "import pinoHttp from 'pino-http';",
        "import pino from 'pino';",
      ].join('\n'),
    );

    expect(groupOf(groups, 'pino')).toEqual(['pino', 'pino-http']);
    expect(groupOf(groups, 'zod')).toEqual(['zod']);
  });
});
