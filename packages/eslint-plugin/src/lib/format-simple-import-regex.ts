/**
 * @file Turns the name of a package into a regex for
 * `eslint-plugin-simple-import-sort`.
 */

/**
 * Characters that have a meaning in a regular expression.
 */
const REGEX_SPECIAL_CHARACTERS = /[.*+?^${}()|[\]\\]/g;

/**
 * End of a whole package name: a subpath, the end of the source, or the
 * `\u0000` that `simple-import-sort` appends to the source of a type import.
 * It is a lookahead, so the length of the match stays the length of the name:
 * `simple-import-sort` puts an import in the group with the longest match.
 */
const PACKAGE_NAME_END = String.raw`(?=/|\u0000|$)`;

/**
 * Normalizes a package pattern or token into a regex suitable for `simple-import-sort`.
 *
 * - A pattern that starts with `^` or `<` is already a regex, or a token.
 * - A relative path (`./`, `../`) becomes one regex for every relative import.
 * - A name that ends with `/`, `-` or `:`, such as `@/`, `expo-` or `node:`,
 * is a prefix: it matches every source that starts with it.
 * - Any other name, such as `fs` or `@nestjs`, matches only that package and
 * its subpaths, so `fs` matches `fs/promises` but not `fs-extra`.
 *
 * @param pattern - Raw pattern or package name.
 * @returns Regex pattern string.
 */
export function formatSimpleImportRegex(pattern: string): string {
  if (pattern === '' || pattern.startsWith('^') || pattern.startsWith('<')) {
    return pattern === '<THIRD_PARTY_MODULES>' ? '^[a-z]' : pattern;
  }

  if (pattern.startsWith('.')) {
    return String.raw`^\.?\.\/`;
  }

  const escaped = pattern.replaceAll(REGEX_SPECIAL_CHARACTERS, String.raw`\$&`);
  const isPrefix = /[/:-]$/.test(pattern);

  return isPrefix ? `^${escaped}` : `^${escaped}${PACKAGE_NAME_END}`;
}
