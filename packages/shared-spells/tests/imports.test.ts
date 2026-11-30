/**
 * @file Tests for the shared import groups.
 */

import { describe, expect, it } from 'vitest';

import * as module from '../src/imports.js';

const { imports } = module;

describe('@famiglio/shared-spells (imports)', () => {
  it('uses an empty string as the group separator', () => {
    expect(module.separator).toBe('');
    expect(module.newline).toBe(module.separator);
    expect(module.nl).toBe(module.separator);
  });

  it('exposes every exported group in the `imports` dictionary', () => {
    for (const [key, value] of Object.entries(imports)) {
      expect(value).toBe(module[key as keyof typeof module]);
    }
  });

  it('contains only non-empty patterns in the groups', () => {
    for (const [key, value] of Object.entries(imports)) {
      if (typeof value === 'string') continue;
      expect(value.length, key).toBeGreaterThan(0);
      for (const pattern of value) {
        expect(pattern, key).not.toBe('');
      }
    }
  });

  it('matches the Node.js built-in modules with the `node:` prefix', () => {
    expect(imports.builtinModules).toContain('node:');
  });

  it('matches side-effect imports', () => {
    expect(imports.sideEffects).toEqual([String.raw`^\u0000`]);
  });
});
