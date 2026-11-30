/**
 * @file Tests for the commit scopes computed for the spellbook workspace.
 */

import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import {
  scopesArray,
  scopesEnum,
  STATIC_SCOPES,
} from '../src/workspace-scopes.js';

/**
 * Parsed `package.json` of `@famiglio/shared-spells`.
 */
const manifest = JSON.parse(
  readFileSync(new URL('../package.json', import.meta.url), 'utf8'),
) as { name: string; description: string };

describe('@famiglio/shared-spells (workspace-scopes)', () => {
  it('starts with the static scopes', () => {
    expect(scopesArray.slice(0, STATIC_SCOPES.length)).toEqual([
      ...STATIC_SCOPES,
    ]);
  });

  it('lists the workspace packages, without the root package', () => {
    expect(scopesArray).toContain(manifest.name);
    expect(scopesArray).toContain('@famiglio/eslint-plugin');
    expect(scopesArray).not.toContain('spellbook');
  });

  it('has no duplicate scopes', () => {
    expect(new Set(scopesArray).size).toBe(scopesArray.length);
  });

  it('describes every scope with the package description', () => {
    expect(Object.keys(scopesEnum)).toEqual(scopesArray);
    expect(scopesEnum[manifest.name]?.description).toBe(manifest.description);
  });
});
