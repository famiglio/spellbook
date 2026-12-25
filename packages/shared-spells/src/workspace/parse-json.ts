/**
 * @file Parses text that can be wrong.
 */

/**
 * Parses a JSON string, returning `undefined` when it is invalid.
 *
 * @param text - JSON source.
 * @returns The parsed value, or `undefined`.
 */
export function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}
