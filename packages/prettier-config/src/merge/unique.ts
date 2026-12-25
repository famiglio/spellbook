/**
 * @file Removes the entries that are there twice.
 */

/**
 * Removes repeated entries, keeping the first one. Entries are compared by
 * value, so two copies of the same override count as one.
 *
 * @param entries - Entries in order.
 * @returns The entries without repeats.
 */
export function unique<T>(entries: readonly T[]): T[] {
  const seen = new Set<string>();
  return entries.filter((entry) => {
    const key = typeof entry === 'string' ? entry : JSON.stringify(entry);
    if (seen.has(key)) {
      return false;
    }
    seen.add(key);
    return true;
  });
}
