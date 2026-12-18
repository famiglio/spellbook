/**
 * @file Tests for the czg prompt configuration.
 */

import { describe, expect, it } from 'vitest';

import {
  COMMIT_TYPE_DEFINITIONS,
  COMMIT_TYPES,
} from '@famiglio/shared-spells/commit-types';
import { scopesArray } from '@famiglio/shared-spells/workspace-scopes';

import configDefault, {
  config,
  prompt as rootPrompt,
  THEME_COLOR_CODE as rootThemeColorCode,
} from '../src/index.js';
import promptDefault, { prompt, THEME_COLOR_CODE } from '../src/prompt.js';

describe('@famiglio/cz-config (prompt)', () => {
  it('exports the prompt configuration from root and prompt entry points', () => {
    expect(configDefault).toBe(prompt);
    expect(config).toBe(prompt);
    expect(rootPrompt).toBe(prompt);
    expect(promptDefault).toBe(prompt);
    expect(rootThemeColorCode).toBe(THEME_COLOR_CODE);
    expect(THEME_COLOR_CODE).toBe('38;5;135');
  });

  it('offers every commit type, in the order of the definitions', () => {
    expect(prompt.types?.map(({ value }) => value)).toEqual(
      COMMIT_TYPE_DEFINITIONS.map(({ type }) => type),
    );
    expect(
      prompt.types
        ?.map(({ value }) => value)
        .toSorted((a, b) => a.localeCompare(b)),
    ).toEqual([...COMMIT_TYPES].toSorted((a, b) => a.localeCompare(b)));
  });

  it('aligns the emoji and descriptions of the types', () => {
    const columns = prompt.types?.map(({ name, emoji = '' }) =>
      name.indexOf(emoji),
    );

    expect(new Set(columns).size).toBe(1);
    for (const { type, description } of COMMIT_TYPE_DEFINITIONS) {
      const choice = prompt.types?.find(({ value }) => value === type);
      expect(choice?.name).toMatch(
        new RegExp(`^${type}: +.+  ${description}$`),
      );
    }
  });

  it('offers an isolated copy of the workspace scopes, without custom scopes', () => {
    expect(prompt.scopes).toEqual(scopesArray);
    expect(prompt.scopes).not.toBe(scopesArray);
    expect(prompt.enableMultipleScopes).toBe(true);
    expect(prompt.scopeEnumSeparator).toBe(',');
    expect(prompt.allowCustomScopes).toBe(false);
    expect(prompt.allowEmptyScopes).toBe(true);
  });

  it('enforces Commitlint header, subject, and body length limits', () => {
    expect(prompt.maxHeaderLength).toBe(99);
    expect(prompt.minSubjectLength).toBe(1);
    expect(prompt.upperCaseSubject).toBe(false);
    expect(prompt.breaklineNumber).toBe(100);
  });

  it('keeps headers within the Commitlint limit of 100, with or without !', () => {
    const commitlintHeaderMax = 100;
    const longest = prompt.maxHeaderLength ?? Infinity;
    const unmarked = `feat: ${'a'.repeat(longest - 'feat: '.length)}`;
    const marked = unmarked.replace('feat:', 'feat!:');

    expect(unmarked.length).toBeLessThanOrEqual(commitlintHeaderMax);
    expect(marked.length).toBe(commitlintHeaderMax);
  });

  it('leaves the emoji out of the message by default', () => {
    expect(prompt.useEmoji).toBe(false);
  });

  it('marks breaking changes with ! and asks for them on features and fixes', () => {
    expect(prompt.markBreakingChangeMode).toBe(true);
    expect(prompt.allowBreakingChanges).toEqual(['feat', 'fix']);
  });

  it('offers standard issue closing and reference prefixes', () => {
    expect(prompt.issuePrefixes?.map(({ value }) => value)).toEqual([
      'Closes',
      'Fixes',
      'Refs',
    ]);
  });
});
