/**
 * @file Composes regex groups for `eslint-plugin-simple-import-sort` using
 * spellbook import spell.
 */

/**
 * Valid import group representation for composing `simple-import-sort` regexes.
 */
export type ImportGroupInput =
  readonly string[] | string[] | string | null | undefined;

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
function formatSimpleImportRegex(pattern: string): string {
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

/**
 * Composes an array of regex groups for `eslint-plugin-simple-import-sort`.
 * Filters empty groups and formats each package name into an anchored regex.
 *
 * @param groups - Array of import categories or package lists.
 * @returns Array of regex groups for `simple-import-sort/imports`.
 * @example
 * ```ts
 * const groups = defineImports(
 *   imports.dotenv,
 *   imports.builtinModules,
 *   imports.uiFrameworks,
 * );
 * ```
 */
export function defineImports(
  ...groups: (ImportGroupInput | ImportGroupInput[])[]
): string[][] {
  const result: string[][] = [];

  const rawGroups =
    groups.length === 1 &&
    Array.isArray(groups[0]) &&
    Array.isArray(groups[0][0])
      ? (groups[0] as ImportGroupInput[])
      : (groups as ImportGroupInput[]);

  for (const group of rawGroups) {
    if (!group) continue;

    if (typeof group === 'string') {
      if (group === '') continue;
      result.push(
        group === '<THIRD_PARTY_MODULES>'
          ? ['^[a-z]', String.raw`^@\w`]
          : [formatSimpleImportRegex(group)],
      );
      continue;
    }

    if (!Array.isArray(group) || group.length === 0) continue;

    const groupRegexes: string[] = [];

    for (const item of group) {
      if (!item || typeof item !== 'string' || item === '') continue;

      if (item === '<THIRD_PARTY_MODULES>') {
        groupRegexes.push('^[a-z]', String.raw`^@\w`);
      } else {
        groupRegexes.push(formatSimpleImportRegex(item));
      }
    }

    if (groupRegexes.length > 0) {
      result.push([...new Set(groupRegexes)]);
    }
  }

  return result;
}

export default defineImports;
