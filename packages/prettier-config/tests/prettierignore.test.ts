/**
 * @file Tests for the Prettier ignore patterns.
 */

import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { getFileInfo } from 'prettier';
import { ignores } from '@famiglio/shared-spells/ignores';

import {
  prettierExceptions,
  prettierIgnore,
  prettierIgnoreFile,
  prettierOnlyIgnores,
} from '../src/prettierignore.js';

describe('@famiglio/prettier-config (prettierignore)', () => {
  it('includes the shared ignores and the Prettier-only ignores', () => {
    expect(prettierIgnore).toEqual(expect.arrayContaining([...ignores.all]));
    expect(prettierIgnore).toEqual(
      expect.arrayContaining([...prettierOnlyIgnores]),
    );
  });

  it('lists every pattern once', () => {
    expect(new Set(prettierIgnore).size).toBe(prettierIgnore.length);
  });

  it('puts the negated patterns last', () => {
    expect(prettierIgnore.slice(-prettierExceptions.length)).toEqual([
      ...prettierExceptions,
    ]);
    expect(
      prettierIgnore
        .slice(0, -prettierExceptions.length)
        .some((pattern) => pattern.startsWith('!')),
    ).toBe(false);
  });

  it('writes one pattern per line, with a final newline', () => {
    expect(prettierIgnoreFile).toBe(`${prettierIgnore.join('\n')}\n`);
  });
});

describe('@famiglio/prettier-config (prettierignore file)', () => {
  /**
   * Temporary folder that holds the generated `.prettierignore`.
   */
  let root: string;

  beforeAll(() => {
    root = mkdtempSync(path.join(os.tmpdir(), 'prettier-config-'));
    writeFileSync(path.join(root, '.prettierignore'), prettierIgnoreFile);
  });

  afterAll(() => {
    rmSync(root, { recursive: true, force: true });
  });

  /**
   * Returns whether Prettier ignores a file with the generated ignore file.
   *
   * @param file - File path, relative to the temporary folder.
   * @returns `true` when Prettier skips the file.
   */
  async function isIgnored(file: string): Promise<boolean> {
    const info = await getFileInfo(path.join(root, file), {
      ignorePath: path.join(root, '.prettierignore'),
    });
    return info.ignored;
  }

  it.each([
    'dist/index.js',
    'packages/ui/node_modules/react/index.js',
    'pnpm-lock.yaml',
    'AGENTS.md',
    'LICENSE',
    'target/debug/build.rs',
  ])('ignores %s', async (file) => {
    expect(await isIgnored(file)).toBe(true);
  });

  it.each([
    'src/index.ts',
    'README.md',
    '.vscode/settings.json',
    'packages/ui/.vscode/extensions.json',
    '.prettierrc.json',
    '.editorconfig',
    'templates/page.hbs',
  ])('formats %s', async (file) => {
    expect(await isIgnored(file)).toBe(false);
  });
});
