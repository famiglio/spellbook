/**
 * @file Tests that lint code samples with the shareable configurations.
 */

import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { beforeAll, describe, expect, it } from 'vitest';

import { ESLint, type Linter } from 'eslint';

import { createIgnores } from '../src/configs/blocks/ignores.js';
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
      'ignores',
      'javascript',
      'json',
      'markdown',
      'nextjs',
      'package-json',
      'prettier',
      'recommended',
      'shell-bash',
    ]);
    expect(plugin.configs).toBe(configs);
    for (const config of Object.values(configs)) {
      expect(config.length).toBeGreaterThan(0);
    }
  });

  it('names every config entry and avoids duplicate ignores or Prettier', () => {
    for (const key of ['recommended', 'nextjs'] as const) {
      const entries = plugin.configs[key];
      const names = entries.map((entry) => entry.name);

      expect(
        names.every((name) => typeof name === 'string' && name.length > 0),
      ).toBe(true);
      expect(names.filter((name) => name === 'famiglio/ignores')).toHaveLength(
        1,
      );
      expect(names.filter((name) => name === 'famiglio/prettier')).toHaveLength(
        1,
      );
      expect(names.slice(-2)).toEqual([
        'famiglio/prettier',
        'famiglio/prettier-shell',
      ]);
    }
  });
});

/**
 * Time limit of the warm-up lint, in milliseconds: the first lint of the file
 * loads every plugin and parser, which takes several seconds on a busy CI
 * runner that also collects coverage.
 */
const WARM_UP_TIMEOUT = 30_000;

describe('@famiglio/eslint-plugin (recommended)', () => {
  const { recommended } = plugin.configs;

  // Pay the one-time cost of loading the plugins here, so that each test
  // below measures only its own lint.
  beforeAll(async () => {
    await ruleIdsFor(recommended, header, 'src/warm-up.ts');
  }, WARM_UP_TIMEOUT);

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

  it.each([
    ['one line', ['/** Number of seconds to wait for a reply. */']],
    [
      'several lines',
      ['/**', ' * Number of seconds to wait for a reply.', ' */'],
    ],
  ])('keeps a JSDoc comment on %s when it fixes', async (_name, comment) => {
    const code = [
      ...headerLines,
      ...comment,
      'export const answer = 42;',
      '',
    ].join('\n');
    const eslint = new ESLint({
      fix: true,
      overrideConfigFile: true,
      overrideConfig: recommended,
    });
    const [result] = await eslint.lintText(code, {
      filePath: path.join(process.cwd(), 'src/example.ts'),
    });

    expect(result?.messages).toEqual([]);
    // ESLint sets `output` only when a fix changes the code.
    expect(result?.output).toBeUndefined();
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

  it('lints package.json with both JSON and node-dependencies rules', async () => {
    const code = [
      '{',
      '  "name": "example",',
      '  "dependencies": {',
      '    "foo": "1.2.3.4"',
      '  },',
      '  "devDependencies": {',
      '    "foo": "^1.0.0"',
      '  },',
      '  "": 1',
      '}',
      '',
    ].join('\n');

    expect(await ruleIdsFor(recommended, code, 'package.json')).toEqual([
      'json/no-empty-keys',
      'node-dependencies/no-dupe-deps',
      'node-dependencies/valid-semver',
    ]);
  });

  it('rejects comments in package.json', async () => {
    const code = '{\n  // illegal comment\n  "name": "example"\n}\n';

    expect(await ruleIdsFor(recommended, code, 'package.json')).toEqual([
      'fatal',
    ]);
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

describe('@famiglio/eslint-plugin (standalone configs)', () => {
  it('lints Markdown files and accepts the five GitHub alerts', async () => {
    const { markdown } = plugin.configs;
    const code = ['NOTE', 'TIP', 'IMPORTANT', 'WARNING', 'CAUTION']
      .map((type) => `> [!${type}]\n> Some text.\n`)
      .join('\n');

    expect(await ruleIdsFor(markdown, code, 'README.md')).toEqual([]);
    expect(await ruleIdsFor(markdown, 'See [missing].\n', 'README.md')).toEqual(
      ['markdown/no-missing-label-refs'],
    );
  });

  it('lints package.json standalone with node-dependencies rules', async () => {
    const code = [
      '{',
      '  "dependencies": {',
      '    "foo": "1.2.3.4"',
      '  },',
      '  "devDependencies": {',
      '    "foo": "^1.0.0"',
      '  }',
      '}',
      '',
    ].join('\n');

    expect(
      await ruleIdsFor(plugin.configs['package-json'], code, 'package.json'),
    ).toEqual([
      'node-dependencies/no-dupe-deps',
      'node-dependencies/valid-semver',
    ]);
  });

  it('lints CSS files standalone', async () => {
    expect(
      await ruleIdsFor(plugin.configs.css, 'body {\n}\n', 'styles.css'),
    ).toEqual(['css/no-empty-blocks']);
  });

  it('lints shell scripts standalone', async () => {
    expect(
      await ruleIdsFor(
        plugin.configs['shell-bash'],
        'echo "hello"\n',
        'script.sh',
      ),
    ).toEqual([]);
  });

  it.each(['recommended', 'nextjs', 'shell-bash'] as const)(
    'lints shell scripts with %s when Prettier has no shell plugin',
    async (name) => {
      // A folder outside the repository, whose Prettier configuration loads a
      // shell plugin.
      const root = mkdtempSync(path.join(tmpdir(), 'eslint-shell-'));

      try {
        const eslint = new ESLint({
          cwd: root,
          overrideConfigFile: true,
          overrideConfig: plugin.configs[name],
        });
        const rulesFor = async (
          code: string,
          file: string,
        ): Promise<(string | null)[]> => {
          const [result] = await eslint.lintText(code, {
            filePath: path.join(root, file),
          });
          return (result?.messages ?? []).map(({ ruleId }) => ruleId);
        };
        const valid = '#!/usr/bin/env bash\necho hi\n';
        const backticks = 'today=`date`\necho "$today"\n';

        expect(await rulesFor(valid, 'script.sh')).toEqual([]);
        expect(await rulesFor(valid, 'script.bash')).toEqual([]);
        expect(await rulesFor(backticks, 'script.sh')).toEqual([
          'shell/no-backticks',
        ]);
      } finally {
        rmSync(root, { force: true, recursive: true });
      }
    },
    WARM_UP_TIMEOUT,
  );

  it('lints JavaScript/TypeScript files standalone', async () => {
    expect(
      await ruleIdsFor(
        plugin.configs.javascript,
        `${header}export const a = {b:1}\n`,
        'src/a.ts',
      ),
    ).toEqual(['prettier/prettier']);
  });

  it('formats with prettier standalone', async () => {
    expect(
      await ruleIdsFor(
        plugin.configs.prettier,
        'export const a = {b:1}\n',
        'src/a.js',
      ),
    ).toEqual(['prettier/prettier']);
  });
});

describe('@famiglio/eslint-plugin (ignores)', () => {
  it('omits famiglio/gitignore when no .gitignore exists in cwd', () => {
    const root = mkdtempSync(path.join(tmpdir(), 'eslint-ignores-missing-'));

    try {
      const entries = createIgnores(root);
      const names = entries.map((entry) => entry.name);

      expect(names).toEqual(['famiglio/ignores']);
    } finally {
      rmSync(root, { force: true, recursive: true });
    }
  });

  it('includes famiglio/gitignore when .gitignore exists in cwd', async () => {
    const root = mkdtempSync(path.join(tmpdir(), 'eslint-ignores-present-'));

    try {
      writeFileSync(path.join(root, '.gitignore'), 'generated/\n', 'utf8');
      const entries = createIgnores(root);
      const names = entries.map((entry) => entry.name);

      expect(names).toEqual(['famiglio/gitignore', 'famiglio/ignores']);

      const eslint = new ESLint({
        cwd: root,
        overrideConfigFile: true,
        overrideConfig: entries,
      });

      expect(
        await eslint.isPathIgnored(path.join(root, 'generated/output.js')),
      ).toBe(true);
      expect(await eslint.isPathIgnored(path.join(root, 'src/index.js'))).toBe(
        false,
      );
    } finally {
      rmSync(root, { force: true, recursive: true });
    }
  });

  it.each([
    ['src/env/index.js', false],
    ['src/build/index.js', false],
    ['src/out/index.js', false],
    ['.venv/lib/site.js', true],
    ['node_modules/pkg/index.js', true],
    ['vendor/github.com/pkg/index.js', true],
    ['AGENTS.md', false],
    ['.changeset/new-rule.md', false],
    ['.changeset/README.md', true],
    ['.agents/skills/deploy/SKILL.md', true],
    ['.vscode/settings.json', false],
    ['src/env.d.ts', false],
  ])('decides that %s is ignored: %s', async (file, ignored) => {
    const root = mkdtempSync(path.join(tmpdir(), 'eslint-ignores-folders-'));

    try {
      const eslint = new ESLint({
        cwd: root,
        overrideConfigFile: true,
        // ESLint also ignores the files that no entry matches.
        overrideConfig: [
          ...createIgnores(root),
          { files: ['**/*.{js,json,md,ts}'] },
        ],
      });

      expect(await eslint.isPathIgnored(path.join(root, file))).toBe(ignored);
    } finally {
      rmSync(root, { force: true, recursive: true });
    }
  });
});
