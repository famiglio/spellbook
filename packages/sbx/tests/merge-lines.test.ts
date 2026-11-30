/**
 * @file Tests for the merge of files with one entry per line.
 */

import { describe, expect, it } from 'vitest';

import { createLinesMerge } from '../src/merge/lines.js';

const merge = createLinesMerge('# from the package');

describe('createLinesMerge', () => {
  it('adds the missing entries at the end, under the heading', () => {
    expect(merge('a\nb\n', 'b\nc\nd\n', { force: false })).toBe(
      'a\nb\n\n# from the package\nc\nd\n',
    );
  });

  it('ignores comments, blank lines and spacing', () => {
    expect(merge('  a  \n', '# note\n\na\n', { force: false })).toBe('  a  \n');
  });

  it('adds each entry once', () => {
    expect(merge('a', 'b\nb\n', { force: false })).toBe(
      'a\n\n# from the package\nb\n',
    );
  });

  it('uses the incoming file when the existing one is empty', () => {
    expect(merge('\n', 'a\n', { force: false })).toBe('a\n');
  });
});
