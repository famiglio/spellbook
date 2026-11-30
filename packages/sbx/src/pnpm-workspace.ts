/**
 * @file Settings that some tools need in `pnpm-workspace.yaml`, such as the
 * `publicHoistPattern` that lets Prettier find its plugins.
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
 * Adds the missing items of list settings to a `pnpm-workspace.yaml`. The
 * comments and formatting of the file are kept, and a missing setting is
 * added at the end, after a blank line.
 * @param text - The content of the file, or `''` for a new file.
 * @param settings - The settings and the items that they must contain.
 * @returns The updated content. It is equal to `text` when nothing had to
 * change.
 * @throws {Error} When the file is not valid YAML, does not hold a mapping,
 * or holds a setting that is not a list.
 */
export function mergePnpmSettings(
  text: string,
  settings: PnpmListSettings,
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

  for (const [key, items] of Object.entries(settings)) {
    const current: unknown = contents.get(key, true);

    if (current === undefined) {
      const name = new Scalar(key);
      name.spaceBefore = contents.items.length > 0;
      contents.add(document.createPair(name, [...items]));
      isChanged = true;
      continue;
    }

    if (!isSeq(current)) {
      throw new Error(`${key} in ${PNPM_WORKSPACE_FILE} is not a list`);
    }

    const present = new Set(current.toJSON() as unknown[]);
    for (const item of items) {
      if (present.has(item)) continue;
      current.add(document.createNode(item));
      isChanged = true;
    }
  }

  return isChanged ? document.toString({ singleQuote: true }) : text;
}
