/**
 * @file Tests for the merge of `.editorconfig` files.
 */

import { describe, expect, it } from 'vitest';

import { mergeEditorconfig } from '../src/index.js';

/**
 * The incoming file used by most tests.
 */
const INCOMING = `# Top-level EditorConfig
root=true

# Global defaults
[*]
charset=utf-8
indent_size=2

# Python
[*.py]
indent_size=4
`;

/**
 * Merges without `force`.
 * @param existing - The existing content.
 * @param incoming - The incoming content.
 * @returns The merged content.
 */
function merge(existing: string, incoming = INCOMING): string {
  return mergeEditorconfig(existing, incoming, { force: false });
}

describe('mergeEditorconfig', () => {
  it('adds the missing properties after the last one of their section', () => {
    const existing = `root=true

[*]
indent_size=8

[*.md]
trim_trailing_whitespace=false
`;

    expect(merge(existing)).toBe(`root=true

[*]
indent_size=8
charset=utf-8

[*.md]
trim_trailing_whitespace=false

# Python
[*.py]
indent_size=4
`);
  });

  it('replaces different values with force', () => {
    const existing = 'root=true\n\n[*]\nindent_size = 8\ncharset=utf-8\n';

    expect(mergeEditorconfig(existing, INCOMING, { force: true })).toBe(
      'root=true\n\n[*]\nindent_size=2\ncharset=utf-8\n\n# Python\n[*.py]\nindent_size=4\n',
    );
  });

  it('matches property names without case and spacing', () => {
    const existing = 'root = true\n\n[*]\nCHARSET = latin1\nindent_size=2\n';

    expect(merge(existing, 'root=true\n[*]\ncharset=utf-8\n')).toBe(existing);
  });

  it('adds root=true before the first section', () => {
    const existing = '# Mine\n[*]\ncharset=utf-8\nindent_size=2\n';

    expect(merge(existing, 'root=true\n[*]\ncharset=utf-8\n')).toBe(
      '# Mine\nroot=true\n\n[*]\ncharset=utf-8\nindent_size=2\n',
    );
  });

  it('keeps the comments and the properties that are only in the existing file', () => {
    const existing = `root=true
# My rule
[*]
charset=utf-8
indent_size=2
end_of_line=crlf ; mine
`;

    expect(merge(existing, 'root=true\n[*]\ncharset=utf-8\n')).toBe(existing);
  });

  it('uses the incoming file when the existing one is empty', () => {
    expect(merge('')).toBe(INCOMING);
  });

  it('adds every missing section, in order', () => {
    const result = merge('root=true\n');

    expect(result).toBe(`root=true

# Global defaults
[*]
charset=utf-8
indent_size=2

# Python
[*.py]
indent_size=4
`);
  });
});
