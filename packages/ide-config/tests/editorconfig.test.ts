/**
 * @file Tests `.editorconfig` with Prettier, which reads it as editors do.
 */

import { cpSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { type Options, resolveConfig } from 'prettier';

describe('.editorconfig', () => {
  let parent: string;
  let project: string;

  beforeAll(() => {
    parent = mkdtempSync(path.join(tmpdir(), 'ide-config-'));
    project = path.join(parent, 'project');
    // The parent has other settings, which `root=true` must keep out.
    writeFileSync(
      path.join(parent, '.editorconfig'),
      '[*]\nindent_size=7\nmax_line_length=33\n',
    );
    cpSync(
      path.join(import.meta.dirname, '..', 'assets', '.editorconfig'),
      path.join(project, '.editorconfig'),
    );
  });

  afterAll(() => {
    rmSync(parent, { force: true, recursive: true });
  });

  /**
   * Reads the settings of a file.
   *
   * @param file - The path of the file, which can be missing.
   * @returns The settings, as Prettier options.
   */
  function settings(file: string): Promise<Options | null> {
    return resolveConfig(path.join(project, file), { editorconfig: true });
  }

  it.each([
    ['a.ts', 2, 80],
    ['a.tsx', 2, 80],
    ['nested/a.cjs', 2, 80],
    ['a.toml', 2, 100],
    ['a.rs', 4, 100],
    ['a.py', 4, 88],
  ])(
    'indents %s with %i spaces, up to %i characters',
    async (file, tabWidth, printWidth) => {
      expect(await settings(file)).toEqual({
        endOfLine: 'lf',
        printWidth,
        tabWidth,
        useTabs: false,
      });
    },
  );

  it.each(['a.json', 'a.yml', 'a.vue', 'a.sh', 'a.svg', '.czrc', 'a.unknown'])(
    'indents %s with 2 spaces, without a length of its own',
    async (file) => {
      expect(await settings(file)).toEqual({
        endOfLine: 'lf',
        tabWidth: 2,
        useTabs: false,
      });
    },
  );

  it.each(['main.go', 'Makefile', 'GNUmakefile', 'rules.mk'])(
    'indents %s with tabs',
    async (file) => {
      expect(await settings(file)).toMatchObject({ useTabs: true });
    },
  );
});
