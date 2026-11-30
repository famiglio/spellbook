/**
 * @file Tests for the Conventional Commit types.
 */

import { describe, expect, it } from 'vitest';

import {
  COMMIT_TYPE_DEFINITIONS,
  COMMIT_TYPES,
  commitTypes,
} from '../src/commit-types.js';

describe('@famiglio/shared-spells (commit-types)', () => {
  it('lists the Conventional Commit types', () => {
    expect(COMMIT_TYPES).toEqual([
      'feat',
      'fix',
      'docs',
      'style',
      'refactor',
      'perf',
      'test',
      'chore',
      'ci',
      'build',
      'revert',
    ]);
    expect(commitTypes).toBe(COMMIT_TYPES);
  });

  it('defines every type once', () => {
    expect(
      COMMIT_TYPE_DEFINITIONS.map(({ type }) => type).toSorted((a, b) =>
        a.localeCompare(b),
      ),
    ).toEqual([...COMMIT_TYPES].toSorted((a, b) => a.localeCompare(b)));
  });

  it('gives every type a title, a description and an emoji', () => {
    for (const definition of COMMIT_TYPE_DEFINITIONS) {
      expect(definition.title, definition.type).not.toBe('');
      expect(definition.description, definition.type).not.toBe('');
      expect(definition.emoji, definition.type).not.toBe('');
    }
  });
});
