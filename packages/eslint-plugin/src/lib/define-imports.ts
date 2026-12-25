/**
 * @file Composes regex groups for `eslint-plugin-simple-import-sort` using
 * spellbook import spell.
 */

import { formatSimpleImportRegex } from './format-simple-import-regex.js';

/**
 * Valid import group representation for composing `simple-import-sort` regexes.
 */
export type ImportGroupInput =
  readonly string[] | string[] | string | null | undefined;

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

  // 1. Accept the groups as arguments, or as one list.
  const rawGroups =
    groups.length === 1 &&
    Array.isArray(groups[0]) &&
    Array.isArray(groups[0][0])
      ? (groups[0] as ImportGroupInput[])
      : (groups as ImportGroupInput[]);

  // 2. Turn each group into its regexes, and leave out the empty ones.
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
