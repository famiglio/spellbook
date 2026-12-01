/**
 * @file Settings that some tools need in `pnpm-workspace.yaml`, such as the
 * `publicHoistPattern` that lets Prettier find its plugins, or the
 * `allowBuilds` that lets Lefthook install its binary.
 */

import { existsSync } from 'node:fs';
import path from 'node:path';

import { Document, isMap, isSeq, parseDocument, Scalar } from 'yaml';

/**
 * The name of the pnpm workspace file.
 */
export const PNPM_WORKSPACE_FILE = 'pnpm-workspace.yaml';

/**
 * pnpm settings that hold lists, such as `publicHoistPattern`, with the
 * items that a tool needs.
 */
export type PnpmListSettings = Readonly<Record<string, readonly string[]>>;

/**
 * pnpm settings that hold a list, such as `publicHoistPattern`, or a mapping,
 * such as `allowBuilds`, with the items or entries that a tool needs.
 */
export type PnpmSettings = Readonly<
  Record<string, readonly string[] | Readonly<Record<string, boolean>>>
>;

/**
 * Combines the pnpm settings of several tools: lists get the items of every
 * tool, and mappings get the entries of every tool.
 * @param settings - The settings of each tool.
 * @returns The combined settings.
 */
export function combinePnpmSettings(
  settings: readonly PnpmSettings[],
): PnpmSettings {
  const combined: Record<string, string[] | Record<string, boolean>> = {};

  for (const entry of settings) {
    for (const [key, value] of Object.entries(entry)) {
      const current = combined[key];
      if (Array.isArray(value)) {
        combined[key] = [
          ...new Set([...(Array.isArray(current) ? current : []), ...value]),
        ];
      } else {
        combined[key] = {
          ...(current && !Array.isArray(current) && current),
          ...(value as Readonly<Record<string, boolean>>),
        };
      }
    }
  }

  return combined;
}

/**
 * Finds the `pnpm-workspace.yaml` that applies to a folder: the first one in
 * the folder or in a parent folder.
 * @param cwd - The project folder.
 * @returns The path of the file, or of a new file in `cwd` if there is none.
 */
export function findPnpmWorkspace(cwd: string): string {
  let dir = path.resolve(cwd);

  for (;;) {
    const file = path.join(dir, PNPM_WORKSPACE_FILE);
    if (existsSync(file)) return file;

    const parent = path.dirname(dir);
    if (parent === dir)
      return path.join(path.resolve(cwd), PNPM_WORKSPACE_FILE);
    dir = parent;
  }
}

/**
 * Adds the missing items of list settings, and the missing entries of
 * mapping settings, to a `pnpm-workspace.yaml`. The comments and formatting
 * of the file are kept, and a missing setting is added at the end, after a
 * blank line. An entry that the file already has keeps its value, so a
 * project that denies a build with `false` keeps denying it.
 * @param text - The content of the file, or `''` for a new file.
 * @param settings - The settings and the items or entries that they must
 * contain.
 * @returns The updated content. It is equal to `text` when nothing had to
 * change.
 * @throws {Error} When the file is not valid YAML, does not hold a mapping,
 * or holds a setting of another kind than the incoming one.
 */
export function mergePnpmSettings(
  text: string,
  settings: PnpmSettings,
): string {
  const document: Document =
    text.trim() === '' ? new Document({}) : parseDocument(text);
  const [error] = document.errors;
  if (error)
    throw new Error(
      `${PNPM_WORKSPACE_FILE} is not valid YAML: ${error.message}`,
    );

  const { contents } = document;
  if (!isMap(contents)) {
    throw new Error(`${PNPM_WORKSPACE_FILE} does not hold a mapping`);
  }

  let isChanged = false;

  for (const [key, value] of Object.entries(settings)) {
    const current: unknown = contents.get(key, true);

    if (current === undefined) {
      const name = new Scalar(key);
      name.spaceBefore = contents.items.length > 0;
      contents.add(
        document.createPair(name, Array.isArray(value) ? [...value] : value),
      );
      isChanged = true;
      continue;
    }

    if (!Array.isArray(value)) {
      if (!isMap(current)) {
        throw new Error(`${key} in ${PNPM_WORKSPACE_FILE} is not a mapping`);
      }
      for (const [entry, allowed] of Object.entries(
        value as Readonly<Record<string, boolean>>,
      )) {
        if (current.has(entry)) continue;
        current.set(entry, allowed);
        isChanged = true;
      }
      continue;
    }

    if (!isSeq(current)) {
      throw new Error(`${key} in ${PNPM_WORKSPACE_FILE} is not a list`);
    }
    const items = value as readonly string[];

    const present = new Set(current.toJSON() as unknown[]);
    for (const item of items) {
      if (present.has(item)) continue;
      current.add(document.createNode(item));
      isChanged = true;
    }
  }

  return isChanged ? document.toString({ singleQuote: true }) : text;
}
