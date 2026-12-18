/**
 * @file Tests that lint commit messages with the Commitlint configuration.
 */

import { describe, expect, it } from 'vitest';

import lint from '@commitlint/lint';
import load from '@commitlint/load';
import type { LintOptions } from '@commitlint/types';
import { COMMIT_TYPE_DEFINITIONS } from '@famiglio/shared-spells/commit-types';
import { scopesArray } from '@famiglio/shared-spells/workspace-scopes';

import config from '../src/index.js';
import { prompt } from '../src/prompt.js';

/**
 * Configuration resolved by Commitlint, with the extended presets.
 */
const loaded = await load(config);

/**
 * Lints a commit message with the resolved configuration.
 *
 * @param message - Commit message to lint.
 * @returns The names of the rules that report an error.
 */
async function errorsFor(message: string): Promise<string[]> {
  const parserOpts = loaded.parserPreset?.parserOpts as
    LintOptions['parserOpts'] | undefined;
  const { errors } = await lint(message, loaded.rules, {
    ...(parserOpts && { parserOpts }),
  });
  return errors.map(({ name }) => name).toSorted((a, b) => a.localeCompare(b));
}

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
