/**
 * @file Merge of `.editorconfig` files, section by section and property by
 * property.
 *
 * The existing file is edited line by line, so its comments, order and
 * formatting are kept:
 *
 * - A missing section is added at the end, with the comments above it.
 * - A missing property is added after the last property of its section.
 * - A different property value is replaced only with `force`.
 * - Properties before the first section, such as `root=true`, are handled as
 * a section of their own.
 */

import type { Merge } from './types.js';

/**
 * A property line of a section.
 */
interface Property {
  /**
  The index of the line.
  */
  line: number;
  /**
  The value, trimmed.
  */
  value: string;
}

/**
 * A section of an `.editorconfig` file.
 */
interface Section {
  /**
  The glob of the section, or `''` for the lines before the first one.
  */
  name: string;
  /**
  The index of the `[glob]` line, or `-1` for the lines before it.
  */
  header: number;
  /**
  The index of the first line of the comments right above the header.
  */
  commentStart: number;
  /**
  The properties, keyed by their lowercase name.
  */
  properties: Map<string, Property>;
  /**
  The index of the last property line, or of the header.
  */
  last: number;
}

const SECTION = /^\s*\[(.*)\]\s*$/;
const PROPERTY = /^\s*([^#;=\s[][^=]*?)\s*=\s*(.*?)\s*$/;
const COMMENT = /^\s*[#;]/;

/**
 * Splits an `.editorconfig` file into its sections.
 * @param lines - The lines of the file.
 * @returns The sections, in order. The first one holds the lines before the
 * first `[glob]` line.
 */
function parseSections(lines: readonly string[]): Section[] {
  const preamble: Section = {
    name: '',
    header: -1,
    commentStart: -1,
    properties: new Map(),
    last: -1,
  };
  const sections = [preamble];
  let current = preamble;

  for (const [index, line] of lines.entries()) {
    const section = SECTION.exec(line);
    if (section) {
      let commentStart = index;
      while (commentStart > 0 && COMMENT.test(lines[commentStart - 1] ?? '')) {
        commentStart -= 1;
      }
      current = {
        name: (section[1] ?? '').trim(),
        header: index,
        commentStart,
        properties: new Map(),
        last: index,
      };
      sections.push(current);
      continue;
    }

    const property = PROPERTY.exec(line);
    if (!property) continue;

    const key = (property[1] ?? '').toLowerCase();
    current.properties.set(key, { line: index, value: property[2] ?? '' });
    current.last = index;
  }

  return sections;
}

/**
 * Merges an incoming `.editorconfig` file into an existing one.
 * @param existing - The content of the file that the project already has.
 * @param incoming - The content of the file from the package.
 * @param options - How to resolve conflicts.
 * @param options.force - Whether the incoming value replaces a different
 * existing value.
 * @returns The merged content.
 */
export const mergeEditorconfig: Merge = (existing, incoming, { force }) => {
  if (existing.trim() === '') return incoming;

  const lines = existing.replace(/\r?\n$/, '').split(/\r?\n/);
  const incomingLines = incoming.replace(/\r?\n$/, '').split(/\r?\n/);
  const sections = parseSections(lines);
  const firstHeader = sections[1]?.header ?? lines.length;

  /**
  Lines to insert, keyed by the index that they go before.
  */
  const inserts = new Map<number, string[]>();
  const appended: string[] = [];

  /**
   * Queues lines to insert before a line.
   * @param index - The line that the new lines go before.
   * @param text - The lines to insert.
   */
  const insert = (index: number, text: readonly string[]) => {
    inserts.set(index, [...(inserts.get(index) ?? []), ...text]);
  };

  for (const section of parseSections(incomingLines)) {
    const target = sections.find(({ name }) => name === section.name);

    if (!target) {
      appended.push(
        '',
        ...incomingLines.slice(section.commentStart, section.last + 1),
      );
      continue;
    }

    for (const [key, property] of section.properties) {
      const line = incomingLines[property.line]?.trim() ?? '';
      const current = target.properties.get(key);

      if (!current) {
        if (target.header === -1 && target.last === -1) {
          // A preamble without properties: add them before the first section.
          insert(firstHeader, [
            line,
            ...(firstHeader < lines.length ? [''] : []),
          ]);
        } else {
          insert(target.last + 1, [line]);
        }
      } else if (force && current.value !== property.value) {
        lines[current.line] = line;
      }
    }
  }

  const result: string[] = [];
  for (const [index, line] of [...lines, undefined].entries()) {
    result.push(...(inserts.get(index) ?? []));
    if (line !== undefined) result.push(line);
  }
  result.push(...appended);

  return `${result.join('\n')}\n`;
};
