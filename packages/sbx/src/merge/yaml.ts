/**
 * @file Deep merge of YAML files, such as `lefthook.yml`.
 *
 * The existing file is edited as a YAML document, so its comments and order
 * are kept:
 *
 * - Mappings are merged key by key, and missing keys are added at the end.
 * - In a list of mappings with a `name`, such as the jobs of a Lefthook hook,
 * an item is matched by its name and merged; an item with a new name is added
 * at the end.
 * - Other lists get the incoming items that they do not contain yet.
 * - A different value is replaced only with `force`.
 */

import { isDeepStrictEqual } from 'node:util';

import {
  type Document,
  isMap,
  isScalar,
  isSeq,
  type Node,
  parseDocument,
  Scalar,
  visit,
} from 'yaml';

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
 * Parses a YAML text.
 * @param text - The YAML source.
 * @param label - The name of the text, used in the error message.
 * @returns The parsed document.
 * @throws {Error} When the text is not valid YAML.
 */
function parseYaml(text: string, label: string): Document {
  const document = parseDocument(text);
  const [error] = document.errors;
  if (error) throw new Error(`${label} is not valid YAML: ${error.message}`);
  return document;
}

/**
 * The quoting style of the strings of a document.
 */
type QuoteStyle = Scalar.Type | undefined;

/**
 * Finds the quoting style that most strings of a document use.
 * @param document - The existing document.
 * @returns `QUOTE_SINGLE` or `QUOTE_DOUBLE` when most strings are quoted that
 * way, or `undefined` for plain strings.
 */
function quoteStyleOf(document: Document): QuoteStyle {
  const counts = new Map<QuoteStyle, number>();
  visit(document, {
    Scalar(key, node) {
      // Keys are almost always plain, so only values tell the style.
      if (key === 'key' || typeof node.value !== 'string') return;
      const style =
        node.type === Scalar.QUOTE_SINGLE || node.type === Scalar.QUOTE_DOUBLE
          ? node.type
          : undefined;
      counts.set(style, (counts.get(style) ?? 0) + 1);
    },
  });

  let best: QuoteStyle;
  let bestCount = 0;
  for (const [style, count] of counts) {
    if (count > bestCount) [best, bestCount] = [style, count];
  }
  return best;
}

/**
 * Creates a node for new data, with the quoting style of the document.
 * @param document - The existing document.
 * @param value - The data of the new node.
 * @param style - The quoting style of the strings.
 * @returns The new node.
 */
function createNode(
  document: Document,
  value: unknown,
  style: QuoteStyle,
): Node {
  const node = document.createNode(value);
  if (style) {
    visit(node, {
      Scalar(key, scalar) {
        if (key !== 'key' && typeof scalar.value === 'string') {
          scalar.type = style;
        }
      },
    });
  }
  return node;
}

/**
 * Reads the `name` of a list item.
 * @param node - A list item of the existing document.
 * @returns The name, or `undefined` if the item is not a mapping with a name.
 */
function nameOf(node: unknown): unknown {
  return isMap(node) ? node.get('name') : undefined;
}

/**
 * Merges incoming data into a node of the existing document.
 * @param document - The existing document, used to create new nodes.
 * @param node - The node of the existing document to update.
 * @param incoming - The data from the incoming file.
 * @param isForced - Whether a different value is replaced.
 * @param style - The quoting style of new strings.
 * @returns The node to keep at that place: `node` itself, or a new node when
 * a different value is replaced.
 */
function mergeNode(
  document: Document,
  node: unknown,
  incoming: unknown,
  isForced: boolean,
  style: QuoteStyle,
): unknown {
  if (isMap(node) && isObject(incoming)) {
    for (const [key, value] of Object.entries(incoming)) {
      const current = node.get(key, true);
      if (current === undefined) {
        node.set(key, createNode(document, value, style));
        continue;
      }
      const merged = mergeNode(document, current, value, isForced, style);
      if (merged !== current) node.set(key, merged);
    }
    return node;
  }

  if (isSeq(node) && Array.isArray(incoming)) {
    for (const item of incoming) {
      const name = isObject(item) ? item['name'] : undefined;
      const match =
        name === undefined
          ? undefined
          : node.items.find((current) => nameOf(current) === name);

      if (match) {
        mergeNode(document, match, item, isForced, style);
        continue;
      }

      const present = node.items.some((current) =>
        isDeepStrictEqual((current as Node).toJSON(), item),
      );
      if (!present) node.add(createNode(document, item, style));
    }
    return node;
  }

  const current = isScalar(node) ? node.value : (node as Node).toJSON();
  return isForced && !isDeepStrictEqual(current, incoming)
    ? createNode(document, incoming, style)
    : node;
}

/**
 * Deep merges an incoming YAML file into an existing one.
 * @param existing - The content of the file that the project already has.
 * @param incoming - The content of the file from the package.
 * @param options - How to resolve conflicts.
 * @param options.force - Whether the incoming value replaces a different
 * existing value.
 * @returns The merged content.
 * @throws {Error} When a file is not valid YAML or does not hold a mapping.
 */
export const mergeYaml: Merge = (existing, incoming, { force }) => {
  const next: unknown = parseYaml(incoming, 'the package file').toJS();
  if (existing.trim() === '') return incoming;

  const document = parseYaml(existing, 'the existing file');
  // A file of comments only holds no data, like the example lefthook.yml that
  // the lefthook package writes when it is installed: use the incoming file.
  if (document.contents === null) return incoming;
  if (!isMap(document.contents)) {
    throw new Error('the existing file does not hold a YAML mapping');
  }

  // Long values stay on one line, as Lefthook commands usually are.
  const options = { lineWidth: 0 };
  const before = document.toString(options);
  mergeNode(document, document.contents, next, force, quoteStyleOf(document));
  const after = document.toString(options);

  return after === before ? existing : after;
};
