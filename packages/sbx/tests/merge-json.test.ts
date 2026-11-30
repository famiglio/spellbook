/**
 * @file Tests for the deep merge of JSONC files.
 */

import { describe, expect, it } from 'vitest';

import { parse } from 'jsonc-parser';

import { mergeJson } from '../src/index.js';

/**
 * Merges without `force`.
 * @param existing - The existing content.
 * @param incoming - The incoming content.
 * @returns The merged content.
 */
function merge(existing: string, incoming: string): string {
  return mergeJson(existing, incoming, { force: false });
}

describe('mergeJson', () => {
  it('adds the missing keys, deeply', () => {
    const result = merge(
      '{ "a": 1, "nested": { "x": 1 } }',
      '{ "b": 2, "nested": { "y": 2 } }',
    );

    expect(parse(result)).toEqual({ a: 1, b: 2, nested: { x: 1, y: 2 } });
  });

  it('keeps the existing values without force', () => {
    const result = merge(
      '{ "a": 1, "n": { "x": 1 } }',
      '{ "a": 2, "n": { "x": 2 } }',
    );

    expect(parse(result)).toEqual({ a: 1, n: { x: 1 } });
  });

  it('uses the incoming values with force', () => {
    const result = mergeJson(
      '{ "a": 1, "n": { "x": 1, "k": true } }',
      '{ "a": 2, "n": { "x": 2 } }',
      { force: true },
    );

    expect(parse(result)).toEqual({ a: 2, n: { x: 2, k: true } });
  });

  it('adds the missing array items at the end, once', () => {
    const result = merge(
      '{ "recommendations": ["b", "mine"] }',
      '{ "recommendations": ["a", "b", "c"] }',
    );

    expect(parse(result)).toEqual({ recommendations: ['b', 'mine', 'a', 'c'] });
  });

  it('compares array items deeply', () => {
    const result = merge(
      '{ "l": [{ "a": 1 }] }',
      '{ "l": [{ "a": 1 }, { "a": 2 }] }',
    );

    expect(parse(result)).toEqual({ l: [{ a: 1 }, { a: 2 }] });
  });

  it('keeps the comments and the formatting of the existing file', () => {
    const existing = `{
  // My editor settings
  "editor.tabSize": 4, // I like 4
  "editor.rulers": [80],
}
`;
    const result = merge(
      existing,
      '{ "editor.tabSize": 2, "files.eol": "lf" }',
    );

    expect(result).toContain('// My editor settings');
    expect(result).toContain('"editor.tabSize": 4, // I like 4');
    expect(result).toContain('"editor.rulers": [80],');
    expect(parse(result)).toEqual({
      'editor.tabSize': 4,
      'editor.rulers': [80],
      'files.eol': 'lf',
    });
  });

  it('writes new keys with the indentation of the file', () => {
    const existing = '{\n    "a": 1,\n    "n": {\n        "x": 1\n    }\n}\n';

    expect(merge(existing, '{ "n": { "y": [1] }, "b": { "c": true } }')).toBe(
      '{\n    "a": 1,\n    "n": {\n        "x": 1,\n        "y": [\n          1\n        ]\n    },\n    "b": {\n      "c": true\n    }\n}\n',
    );
  });

  it('adds a new key after a comment on the line of the last key', () => {
    const existing = '{\n  "a": 1 // one\n}\n';

    expect(merge(existing, '{ "b": 2 }')).toBe(
      '{\n  "a": 1, // one\n  "b": 2\n}\n',
    );
  });

  it('keeps the trailing comma style', () => {
    expect(merge('{\n  "a": 1,\n}\n', '{ "b": 2 }')).toBe(
      '{\n  "a": 1,\n  "b": 2,\n}\n',
    );
  });

  it('keeps one-line objects and arrays on one line', () => {
    expect(
      merge('{ "a": 1, "l": ["x"] }', '{ "l": ["y"], "b": { "c": 2 } }'),
    ).toBe('{ "a": 1, "l": ["x", "y"], "b": { "c": 2 } }');
  });

  it('fills empty objects and arrays', () => {
    expect(merge('{}', '{ "a": 1 }')).toBe('{"a": 1}');
    expect(merge('{\n}\n', '{ "a": 1 }')).toBe('{\n  "a": 1\n}\n');
    expect(merge('{ "l": [] }', '{ "l": [1] }')).toBe('{ "l": [1] }');
  });

  it('reads incoming files with comments and trailing commas', () => {
    const result = merge('{}', '{\n  // c\n  "a": [1, 2,],\n}');

    expect(parse(result)).toEqual({ a: [1, 2] });
  });

  it('returns the existing text when nothing changes', () => {
    const existing = '{ "a": [1, 2], "b": { "c": 3 } }';

    expect(merge(existing, '{ "a": [2], "b": { "c": 3 } }')).toBe(existing);
  });

  it('uses the incoming file when the existing one is empty', () => {
    expect(merge('  \n', '{ "a": 1 }\n')).toBe('{ "a": 1 }\n');
  });

  it('throws on an invalid existing file', () => {
    expect(() => merge('{ "a": ', '{}')).toThrow(
      'the existing file is not valid JSON',
    );
  });

  it('throws when the existing file does not hold an object', () => {
    expect(() => merge('[1]', '{}')).toThrow('does not hold a JSON object');
  });
});
