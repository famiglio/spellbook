/**
 * @file Deep merge of JSON with comments (JSONC) files, such as the VS Code
 * `settings.json` and `extensions.json`.
 *
 * The existing file is edited in place, so its comments, order and
 * formatting are kept. Only the missing (or, with `force`, the different)
 * values are written, with the indentation of the lines around them.
 */

import { isDeepStrictEqual } from 'node:util';

import {
  findNodeAtLocation,
  type JSONPath,
  type Node,
  parse,
  type ParseError,
  parseTree,
  printParseErrorCode,
} from 'jsonc-parser';

import type { Merge } from './types.js';

/**
 * Checks whether a value is a plain object (not an array and not `null`).
 * @param value - The value to check.
 * @returns `true` if `value` is a plain object.
 */
function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Parses a JSONC text, allowing comments and trailing commas.
 * @param text - The text to parse.
 * @param label - The name of the text, used in the error message.
 * @returns The parsed value.
 * @throws {Error} When the text is not valid JSONC.
 */
function parseJsonc(text: string, label: string): unknown {
  const errors: ParseError[] = [];
  const value: unknown = parse(text, errors, {
    allowTrailingComma: true,
    disallowComments: false,
  });

  const [error] = errors;
  if (error) {
    throw new Error(
      `${label} is not valid JSON: ${printParseErrorCode(error.error)} at offset ${error.offset}`,
    );
  }

  return value;
}

/**
 * Finds the node at a path of a JSONC text.
 * @param text - The JSONC source to search.
 * @param path - The keys and indexes that lead to the node.
 * @returns The syntax tree node at that location.
 * @throws {Error} When there is no node at the path.
 */
function nodeAt(text: string, path: JSONPath): Node {
  const root = parseTree(text, [], { allowTrailingComma: true });
  const node = root && findNodeAtLocation(root, path);
  if (!node) throw new Error(`no value at ${JSON.stringify(path)}`);
  return node;
}

/**
 * Returns the indentation of the line that contains an offset.
 * @param text - The JSONC source.
 * @param offset - A character position inside the line.
 * @returns The spaces and tabs at the start of the line.
 */
function indentationAt(text: string, offset: number): string {
  const lineStart = text.lastIndexOf('\n', offset - 1) + 1;
  return /^[\t ]*/.exec(text.slice(lineStart))?.[0] ?? '';
}

/**
 * Serializes a value, indenting its lines after the first one.
 * @param value - Any JSON-serializable data.
 * @param indent - The indentation of the line that the value starts on.
 * @param isInline - Whether to write the value on one line.
 * @returns The JSON text of the value.
 */
function stringify(value: unknown, indent: string, isInline: boolean): string {
  return isInline
    ? JSON.stringify(value, undefined, 1).replaceAll(/\n\s*/g, ' ')
    : JSON.stringify(value, undefined, 2).split('\n').join(`\n${indent}`);
}

/**
 * Inserts a new last element into an object or an array.
 * @param text - The JSONC source to edit.
 * @param container - The object or array node.
 * @param element - Builds the text of the element from its indentation and
 * whether it goes on the same line as its container.
 * @returns The updated text.
 */
function appendElement(
  text: string,
  container: Node,
  element: (indent: string, isInline: boolean) => string,
): string {
  const start = container.offset;
  const end = container.offset + container.length - 1; // the `}` or `]`
  const isInline = !text.slice(start, end).includes('\n');
  const last = container.children?.at(-1);

  if (!last) {
    if (isInline) {
      return `${text.slice(0, start + 1)}${element('', true)}${text.slice(end)}`;
    }
    const indent = `${indentationAt(text, start)}  `;
    const body = text.slice(start + 1, end).trimEnd();
    return `${text.slice(0, start + 1)}${body}\n${indent}${element(indent, false)}\n${indentationAt(text, end)}${text.slice(end)}`;
  }

  const lastEnd = last.offset + last.length;
  let position = lastEnd;
  while (text[position] === ' ' || text[position] === '\t') position += 1;
  const hasTrailingComma = text[position] === ',';
  if (hasTrailingComma) position += 1;

  if (isInline) {
    // Insert right after the last element, or after its trailing comma.
    const at = hasTrailingComma ? position : lastEnd;
    const separator = hasTrailingComma ? ' ' : ', ';
    const after = hasTrailingComma ? ',' : '';
    return `${text.slice(0, at)}${separator}${element('', true)}${after}${text.slice(at)}`;
  }

  // Go to the end of the line, after a comment that follows the last element.
  const rest = text.slice(position);
  const lineComment = /^[\t ]*(?:\/\/[^\n]*|\/\*.*?\*\/[\t ]*)?/.exec(rest);
  const lineEnd = position + (lineComment?.[0].length ?? 0);
  const indent = indentationAt(text, last.offset);
  const inserted = `\n${indent}${element(indent, false)}${hasTrailingComma ? ',' : ''}`;
  const comma = hasTrailingComma ? '' : ',';

  return `${text.slice(0, lastEnd)}${comma}${text.slice(lastEnd, lineEnd)}${inserted}${text.slice(lineEnd)}`;
}

/**
 * Replaces the value of a node.
 * @param text - The JSONC source to edit.
 * @param node - The syntax tree node whose text is replaced.
 * @param value - The data written in its place.
 * @returns The updated text.
 */
function replaceNode(text: string, node: Node, value: unknown): string {
  const end = node.offset + node.length;
  const isInline = !text.slice(node.offset, end).includes('\n');
  const json = stringify(value, indentationAt(text, node.offset), isInline);
  return `${text.slice(0, node.offset)}${json}${text.slice(end)}`;
}

/**
 * Merges an incoming value into the existing value found at `path`.
 *
 * - Objects are merged key by key.
 * - Arrays get the incoming items that they do not contain yet, at the end.
 * - A missing value is added.
 * - A different value is replaced only with `isForced`.
 * @param text - The current text of the file.
 * @param path - The location of the value in the file.
 * @param existing - The value at `path` in the existing file.
 * @param incoming - The value at `path` in the incoming file.
 * @param isForced - Whether a different value is replaced.
 * @returns The updated text.
 */
function mergeValue(
  text: string,
  path: JSONPath,
  existing: unknown,
  incoming: unknown,
  isForced: boolean,
): string {
  if (isObject(existing) && isObject(incoming)) {
    let result = text;
    for (const [key, value] of Object.entries(incoming)) {
      result = Object.hasOwn(existing, key)
        ? mergeValue(result, [...path, key], existing[key], value, isForced)
        : appendElement(
            result,
            nodeAt(result, path),
            (indent, isInline) =>
              `${JSON.stringify(key)}: ${stringify(value, indent, isInline)}`,
          );
    }
    return result;
  }

  if (Array.isArray(existing) && Array.isArray(incoming)) {
    let result = text;
    for (const item of incoming) {
      if (existing.some((current) => isDeepStrictEqual(current, item))) {
        continue;
      }
      result = appendElement(result, nodeAt(result, path), (indent, isInline) =>
        stringify(item, indent, isInline),
      );
    }
    return result;
  }

  return isForced && !isDeepStrictEqual(existing, incoming)
    ? replaceNode(text, nodeAt(text, path), incoming)
    : text;
}

/**
 * Deep merges an incoming JSONC file into an existing one.
 * @param existing - The content of the file that the project already has.
 * @param incoming - The content of the file from the package.
 * @param options - How to resolve conflicts.
 * @param options.force - Whether the incoming value replaces a different
 * existing value.
 * @returns The merged content.
 * @throws {Error} When a file is not valid JSONC or does not hold an object.
 */
export const mergeJson: Merge = (existing, incoming, { force }) => {
  const next = parseJsonc(incoming, 'the package file');
  if (existing.trim() === '') return incoming;

  const current = parseJsonc(existing, 'the existing file');
  if (!isObject(current)) {
    throw new Error('the existing file does not hold a JSON object');
  }

  return mergeValue(existing, [], current, next, force);
};
