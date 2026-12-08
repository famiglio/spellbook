/**
 * @file Tests that lint code samples with the shareable configurations.
 */

import { readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

import { ESLint, type Linter } from 'eslint';

import { configs } from '../src/configs/index.js';
import plugin from '../src/index.js';

/**
 * Parsed `package.json` of `@famiglio/eslint-plugin`.
 */
const manifest = JSON.parse(
  readFileSync(new URL('../package.json', import.meta.url), 'utf8'),
) as { name: string; version: string };

/**
 * Lints a code sample with a configuration and returns the IDs of the rules
 * that reported a problem.
 *
 * @param config - Flat configuration to lint with.
 * @param code - Source code to lint.
 * @param file - Path of the file, relative to the package folder.
 * @returns The sorted, unique rule IDs.
 */
async function ruleIdsFor(
  config: Linter.Config[],
  code: string,
  file: string,
): Promise<string[]> {
  const eslint = new ESLint({
    overrideConfigFile: true,
    overrideConfig: config,
  });
  const [result] = await eslint.lintText(code, {
    filePath: path.join(process.cwd(), file),
  });

  return [
    ...new Set(result?.messages.map((message) => message.ruleId ?? 'fatal')),
  ].toSorted((a, b) => a.localeCompare(b));
}

/**
 * File overview that every JavaScript and TypeScript sample starts with, as
 * lines followed by a blank line.
 */
const headerLines = ['/**', ' * @file Example module.', ' */', ''];

/**
 * {@link headerLines} as a string, to put before a one-line sample.
 */
const header = `${headerLines.join('\n')}\n`;

describe('@famiglio/eslint-plugin (plugin)', () => {
  it('takes its name and version from package.json', () => {
    expect(plugin.meta).toEqual({
      name: manifest.name,
      version: manifest.version,
      namespace: 'famiglio',
    });
  });

  it('exposes every configuration', () => {
    expect(
      Object.keys(plugin.configs).toSorted((a, b) => a.localeCompare(b)),
    ).toEqual([
      'css',
      'json',
      'markdown',
      'nextjs',
      'recommended',
      'shell-bash',
    ]);
    expect(plugin.configs).toBe(configs);
    for (const config of Object.values(configs)) {
      expect(config.length).toBeGreaterThan(0);
    }
  });
});

describe('@famiglio/eslint-plugin (recommended)', () => {
  const { recommended } = plugin.configs;

  it('accepts code that follows the rules', async () => {
    const code = [
      ...headerLines,
      "import { readFileSync } from 'node:fs';",
      '',
      "export const text: string = readFileSync('a.txt', 'utf8');",
      '',
    ].join('\n');

    expect(await ruleIdsFor(recommended, code, 'src/example.ts')).toEqual([]);
  });

  it('reports unsorted imports', async () => {
    const code = [
      ...headerLines,
      "import path from 'node:path';",
      "import { readFileSync } from 'node:fs';",
      '',
      'export const values: unknown[] = [path, readFileSync];',
      '',
    ].join('\n');

    expect(await ruleIdsFor(recommended, code, 'src/example.ts')).toEqual([
      'simple-import-sort/imports',
    ]);
  });

  it('reports unused variables, unless they start with `_`', async () => {
    const code = [
      ...headerLines,
      'const unused = 1;',
      'const _ignored = 2;',
      '',
      'export {};',
      '',
    ].join('\n');

    expect(await ruleIdsFor(recommended, code, 'src/example.ts')).toEqual([
      '@typescript-eslint/no-unused-vars',
    ]);
  });

  it('requires a file overview with an @file tag', async () => {
    expect(
      await ruleIdsFor(recommended, 'export {};\n', 'src/example.ts'),
    ).toEqual(['jsdoc/require-file-overview']);
  });

  it('requires kebab-case file names', async () => {
    expect(
      await ruleIdsFor(recommended, `${header}export {};\n`, 'src/MyModule.ts'),
    ).toEqual(['unicorn/filename-case']);
  });

  it('reports code that Prettier would format differently', async () => {
    expect(
      await ruleIdsFor(
        recommended,
        `${header}export const a = {b:1}\n`,
        'src/a.ts',
      ),
    ).toEqual(['prettier/prettier']);
  });

  it('lints JSON files', async () => {
    expect(
      await ruleIdsFor(recommended, '{ "a": 1, "a": 2 }\n', 'data.json'),
    ).toEqual(['json/no-duplicate-keys']);
  });
});

describe('@famiglio/eslint-plugin (nextjs)', () => {
  it('allows camelCase dynamic route segments in file names', async () => {
    const file = 'app/[productId].ts';

    expect(
      await ruleIdsFor(
        plugin.configs.recommended,
        `${header}export {};\n`,
        file,
      ),
    ).toEqual(['unicorn/filename-case']);
    expect(
      await ruleIdsFor(plugin.configs.nextjs, `${header}export {};\n`, file),
    ).toEqual([]);
  });
});

describe('@famiglio/eslint-plugin (markdown)', () => {
  const { markdown } = plugin.configs;

  it('accepts the five GitHub alerts', async () => {
    const code = ['NOTE', 'TIP', 'IMPORTANT', 'WARNING', 'CAUTION']
      .map((type) => `> [!${type}]\n> Some text.\n`)
      .join('\n');

    expect(await ruleIdsFor(markdown, code, 'README.md')).toEqual([]);
  });

  it('reports other missing label references', async () => {
    expect(await ruleIdsFor(markdown, 'See [missing].\n', 'README.md')).toEqual(
      ['markdown/no-missing-label-refs'],
    );
  });
});
