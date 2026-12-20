/**
 * @file Tests that lint commit messages with the Commitlint configuration.
 */

import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { afterEach, describe, expect, it } from 'vitest';

import lint from '@commitlint/lint';
import load from '@commitlint/load';
import type { LintOptions, UserConfig } from '@commitlint/types';
import { COMMIT_TYPE_DEFINITIONS } from '@famiglio/shared-spells/commit-types';
import { scopesArray } from '@famiglio/shared-spells/workspace-scopes';

import config, { createConfig } from '../src/index.js';
import { prompt } from '../src/prompt.js';

/**
 * Lints a commit message with a configuration.
 *
 * @param message - Commit message to lint.
 * @param userConfig - Configuration to resolve with Commitlint.
 * @returns The names of the rules that report an error.
 */
async function errorsFor(
  message: string,
  userConfig: UserConfig = config,
): Promise<string[]> {
  const loaded = await load(userConfig);
  const parserOpts = loaded.parserPreset?.parserOpts as
    LintOptions['parserOpts'] | undefined;
  const { errors } = await lint(message, loaded.rules, {
    ...(parserOpts && { parserOpts }),
  });
  return errors.map(({ name }) => name).toSorted((a, b) => a.localeCompare(b));
}

/**
 * Temporary folders created by {@link createFolder}.
 */
const folders: string[] = [];

/**
 * Creates a temporary folder with JSON and text files.
 *
 * @param files - File contents, keyed by their path relative to the folder.
 * Objects are written as JSON.
 * @returns The absolute path of the folder.
 */
function createFolder(files: Record<string, object | string>): string {
  const root = mkdtempSync(path.join(tmpdir(), 'commitlint-config-'));
  folders.push(root);
  for (const [file, content] of Object.entries(files)) {
    const target = path.join(root, file);
    mkdirSync(path.dirname(target), { recursive: true });
    writeFileSync(
      target,
      typeof content === 'string' ? content : JSON.stringify(content),
    );
  }
  return root;
}

/**
 * A Bun monorepo with one package. Discovery reads its `workspaces` globs
 * without running Bun.
 */
const MONOREPO = {
  'package.json': { name: 'acme', private: true, workspaces: ['packages/*'] },
  'bun.lock': '',
  'packages/api/package.json': { name: '@acme/api' },
};

/**
 * A repository with only a root package.
 */
const SINGLE_PACKAGE = { 'package.json': { name: 'app' }, 'bun.lock': '' };

afterEach(() => {
  for (const root of folders.splice(0)) {
    rmSync(root, { recursive: true, force: true });
  }
});

describe('@famiglio/commitlint-config (rules)', () => {
  it.each([
    'feat: add a page',
    'fix(@famiglio/eslint-plugin): fix the import groups',
    'fix(@famiglio/shared-spells,@famiglio/eslint-plugin): fix groups',
    'chore(release): publish new versions',
    'feat(@famiglio/cz-config): ✨ add the prompt',
    `feat: ${'a'.repeat(94)}`,
    'docs: update the readme\n\nExplain how to install the package.',
  ])('accepts %j', async (message) => {
    expect(await errorsFor(message)).toEqual([]);
  });

  it.each([
    ['feature: add a page', 'type-enum'],
    ['feat(unknown): add a page', 'scope-enum'],
    ['feat: add a page.', 'subject-full-stop'],
    ['feat:', 'subject-empty'],
    [`feat: ${'a'.repeat(95)}`, 'header-max-length'],
    [`feat: add a page\n\n${'a'.repeat(101)}`, 'body-max-line-length'],
  ])('rejects %j (%s)', async (message, rule) => {
    expect(await errorsFor(message)).toContain(rule);
  });
});

describe('@famiglio/commitlint-config (prompt)', () => {
  it('offers every commit type', () => {
    expect(Object.keys(prompt.questions?.type?.enum ?? {})).toEqual(
      COMMIT_TYPE_DEFINITIONS.map(({ type }) => type),
    );
  });

  it('offers the workspace scopes, several at once', () => {
    expect(Object.keys(prompt.questions?.scope?.enum ?? {})).toEqual(
      scopesArray,
    );
    expect(prompt.settings).toMatchObject({
      enableMultipleScopes: true,
      scopeEnumSeparator: ',',
    });
  });
});

describe('@famiglio/commitlint-config (createConfig)', () => {
  it('rejects a scope that is not a package of the monorepo', async () => {
    const userConfig = createConfig({ cwd: createFolder(MONOREPO) });

    expect(await errorsFor('fix(@acme/api): x', userConfig)).toEqual([]);
    expect(await errorsFor('fix(api): x', userConfig)).toEqual(['scope-enum']);
  });

  it('accepts any scope in a single-package repository', async () => {
    const userConfig = createConfig({ cwd: createFolder(SINGLE_PACKAGE) });

    expect(userConfig.rules?.['scope-enum']).toEqual([0]);
    expect(await errorsFor('fix(api): x', userConfig)).toEqual([]);
  });

  it('accepts the extra scopes next to the packages', async () => {
    const userConfig = createConfig({
      cwd: createFolder(MONOREPO),
      scopes: ['docs'],
    });

    expect(await errorsFor('fix(docs): x', userConfig)).toEqual([]);
    expect(await errorsFor('fix(@acme/api,docs): x', userConfig)).toEqual([]);
    expect(await errorsFor('fix(deps): x', userConfig)).toEqual(['scope-enum']);
    expect(
      Object.keys(userConfig.prompt?.questions?.scope?.enum ?? {}),
    ).toEqual(['release', 'docs', '@acme/api']);
  });
});

describe('@famiglio/commitlint-config (extends)', () => {
  it('extends config-conventional by its absolute path', () => {
    for (const userConfig of [config, createConfig()]) {
      expect(userConfig.extends).toEqual([
        expect.stringMatching(
          /[/\\]@commitlint[/\\]config-conventional[/\\].+\.js$/,
        ),
      ]);
      expect(path.isAbsolute(String(userConfig.extends?.[0]))).toBe(true);
    }
  });
});
