/**
 * @file Tests for the czg prompt configuration.
 */

import { describe, expect, it } from 'vitest';

import {
  COMMIT_TYPE_DEFINITIONS,
  COMMIT_TYPES,
} from '@famiglio/shared-spells/commit-types';
import { scopesArray } from '@famiglio/shared-spells/workspace-scopes';

import config from '../src/index.js';
import { prompt } from '../src/prompt.js';

describe('@famiglio/cz-config (prompt)', () => {
  it('is the default export of the package', () => {
    expect(config).toBe(prompt);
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

  it('offers the workspace scopes, several at once', () => {
    expect(prompt.scopes).toEqual(scopesArray);
    expect(prompt.enableMultipleScopes).toBe(true);
    expect(prompt.scopeEnumSeparator).toBe(',');
  });

  it('uses the Commitlint header length', () => {
    expect(prompt.maxHeaderLength).toBe(72);
  });

  it('leaves the emoji out of the message by default', () => {
    expect(prompt.useEmoji).toBe(false);
  });

  it('asks for breaking changes only for features and fixes', () => {
    expect(prompt.allowBreakingChanges).toEqual(['feat', 'fix']);
  });
});
