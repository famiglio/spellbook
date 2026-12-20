/**
 * @file Tests for the Prettier ignore patterns.
 */

import { readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

import { getFileInfo } from 'prettier';
import { ignores } from '@famiglio/shared-spells/ignores';

import {
  prettierExceptions,
  prettierIgnore,
  prettierIgnoreFile,
  prettierOnlyIgnores,
} from '../src/prettierignore.js';

describe('@famiglio/prettier-config (prettierignore)', () => {
  it('includes the shared and the Prettier-only ignores, except the instructions of AI agents', () => {
    const formatted = new Set(['**/AGENTS.md', '**/CLAUDE.md', '**/GEMINI.md']);
    const expected = [...ignores.all, ...prettierOnlyIgnores].filter(
      (pattern) => !formatted.has(pattern),
    );

    expect(new Set(prettierIgnore)).toEqual(
      new Set([...expected, ...prettierExceptions]),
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

  it('writes one pattern per line, in order, with a final newline', () => {
    const lines = prettierIgnoreFile.split('\n');

    expect(
      lines.filter((line) => line !== '' && !line.startsWith('#')),
    ).toEqual(prettierIgnore);
    expect(prettierIgnoreFile).toMatch(/[^\n]\n$/);
  });
});

describe('@famiglio/prettier-config (assets/.prettierignore)', () => {
  /**
   * The ignore file that projects copy.
   */
  const asset = path.join(
    import.meta.dirname,
    '..',
    'assets',
    '.prettierignore',
  );

  /**
   * Returns whether Prettier ignores a file with the asset.
   *
   * @param file - File path, relative to the folder of the asset.
   * @returns `true` when Prettier skips the file.
   */
  async function isIgnored(file: string): Promise<boolean> {
    const info = await getFileInfo(path.join(path.dirname(asset), file), {
      ignorePath: asset,
    });
    return info.ignored;
  }

  it('has the content that the source generates', () => {
    expect(readFileSync(asset, 'utf8')).toBe(prettierIgnoreFile);
  });

  it.each([
    'dist/index.js',
    'packages/ui/node_modules/react/index.js',
    'pnpm-lock.yaml',
    'Cargo.lock',
    'target/debug/build.rs',
    '.venv/lib/site.py',
    'vendor/github.com/pkg/main.go',
    'LICENSE',
    'packages/ui/CHANGELOG.md',
    'types/index.d.ts',
    '.changeset/new-rule.md',
    '.claude/settings.json',
    '.github/instructions/rules.instructions.md',
    'README.md:Zone.Identifier',
  ])('ignores %s', async (file) => {
    expect(await isIgnored(file)).toBe(true);
  });

  it.each([
    'src/index.ts',
    'src/env/index.ts',
    'src/build/index.ts',
    'src/out/index.ts',
    'README.md',
    'AGENTS.md',
    'packages/ui/CLAUDE.md',
    'GEMINI.md',
    '.github/workflows/check.yml',
    '.vscode/settings.json',
    'packages/ui/.vscode/extensions.json',
    '.prettierrc.json',
    '.editorconfig',
    'templates/page.hbs',
  ])('formats %s', async (file) => {
    expect(await isIgnored(file)).toBe(false);
  });
});
