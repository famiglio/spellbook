/**
 * @file Tests for the deep merge of YAML files.
 */

import { describe, expect, it } from 'vitest';

import { mergeYaml } from '../src/index.js';

/**
 * Merges without `force`.
 * @param existing - The existing content.
 * @param incoming - The incoming content.
 * @returns The merged content.
 */
function merge(existing: string, incoming: string): string {
  return mergeYaml(existing, incoming, { force: false });
}

describe('mergeYaml', () => {
  it('adds missing keys and keeps the comments', () => {
    const existing = '# Mine\npre-commit:\n  piped: true # keep\n';

    expect(
      merge(existing, 'pre-commit:\n  piped: false\ncommit-msg:\n  jobs: []\n'),
    ).toBe(
      '# Mine\npre-commit:\n  piped: true # keep\ncommit-msg:\n  jobs: []\n',
    );
  });

  it('matches list items by name and adds the new ones', () => {
    const existing = `pre-commit:
  jobs:
    - name: 'eslint'
      run: 'mine'
`;
    const incoming = `pre-commit:
  jobs:
    - name: 'eslint'
      run: 'theirs'
      stage_fixed: true
    - name: 'cspell'
      run: 'cspell'
`;

    expect(merge(existing, incoming)).toBe(`pre-commit:
  jobs:
    - name: 'eslint'
      run: 'mine'
      stage_fixed: true
    - name: 'cspell'
      run: 'cspell'
`);
  });

  it('replaces a file that holds only comments', () => {
    expect(merge('# example\n# pre-push:\n#   jobs: []\n', 'a: 1\n')).toBe(
      'a: 1\n',
    );
  });

  it('replaces different values with force', () => {
    expect(
      mergeYaml(
        "jobs:\n  - name: 'a'\n    run: 'mine'\n",
        "jobs:\n  - name: 'a'\n    run: 'theirs'\n",
        {
          force: true,
        },
      ),
    ).toBe("jobs:\n  - name: 'a'\n    run: 'theirs'\n");
  });

  it('adds missing items to lists of values', () => {
    expect(merge('glob:\n  - a\n', 'glob:\n  - a\n  - b\n')).toBe(
      'glob:\n  - a\n  - b\n',
    );
  });

  it('returns the existing text when nothing changes', () => {
    const existing = 'a:   1   # spaced\nlist: [x, y]\n';

    expect(merge(existing, 'a: 2\nlist: [y]\n')).toBe(existing);
  });

  it('uses the incoming file when the existing one is empty', () => {
    expect(merge('\n', 'a: 1\n')).toBe('a: 1\n');
  });

  it('throws on invalid YAML or a file without a mapping', () => {
    expect(() => merge('a: [', 'a: 1\n')).toThrow('is not valid YAML');
    expect(() => merge('- a\n', 'a: 1\n')).toThrow(
      'does not hold a YAML mapping',
    );
  });
});
