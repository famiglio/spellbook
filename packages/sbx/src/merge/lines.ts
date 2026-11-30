/**
 * @file Merge of files with one entry per line, such as `.prettierignore`.
 */

import type { Merge } from './types.js';

/**
 * Checks whether a line is an entry: not empty and not a `#` comment.
 * @param line - The line, trimmed.
 * @returns `true` if the line is an entry.
 */
function isEntry(line: string): boolean {
  return line !== '' && !line.startsWith('#');
}

/**
 * Creates a merge that adds the incoming entries that the existing file does
 * not have, at its end and in their order, under a comment.
 * @param heading - The comment written above the added entries, for example
 * `# @famiglio/prettier-config`.
 * @returns The merge. It ignores `force`, because entries have no values.
 */
export function createLinesMerge(heading: string): Merge {
  return (existing, incoming) => {
    if (existing.trim() === '') return incoming;

    const present = new Set(existing.split(/\r?\n/).map((line) => line.trim()));
    const missing = [
      ...new Set(
        incoming
          .split(/\r?\n/)
          .map((line) => line.trim())
          .filter((line) => isEntry(line) && !present.has(line)),
      ),
    ];

    if (missing.length === 0) return existing;

    const base = existing.replace(/\s*$/, '');
    return `${base}\n\n${heading}\n${missing.join('\n')}\n`;
  };
}
