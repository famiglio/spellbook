/**
 * @file Compares the skill of a package with its assets.
 */

import path from 'node:path';

import { isCopy } from './is-copy.ts';
import { listFiles } from './list-files.ts';
import { read } from './read.ts';

/**
 * Compares the skill of one package with its assets.
 *
 * @param root - The folder of the package.
 * @returns The problems, one sentence for each.
 */
export function findProblems(root: string): string[] {
  // 1. Read the assets, the text of the skill and the manifest.
  const assets = listFiles(path.join(root, 'assets'));
  const skill = listFiles(path.join(root, 'skills'))
    .filter((file) => path.basename(file) === 'SKILL.md')
    .map((file) => read(root, 'skills', file))
    .join('\n');
  const manifest = JSON.parse(read(root, 'package.json')) as {
    files?: string[];
    name: string;
  };
  const problems: string[] = [];

  if (assets.length > 0 && !manifest.files?.includes('assets/**')) {
    problems.push('package.json does not publish assets/**: add it to files.');
  }

  // 2. Every asset that the skill names must exist.
  // A skill names an asset by its path in node_modules, or in $PKG_ROOT when
  // the package is installed for the whole machine.
  const prefix = String.raw`(?:node_modules/${manifest.name}/assets|\$PKG_ROOT)/`;
  const pattern = new RegExp(String.raw`${prefix}([\w./-]*[\w-])`, 'g');
  const named = new Set(
    Array.from(skill.matchAll(pattern), (match) => match[1] ?? ''),
  );
  for (const file of named) {
    if (!assets.includes(file)) {
      problems.push(
        `The skill uses assets/${file}, which does not exist: correct the path, or add the file.`,
      );
    }
  }

  // 3. The skill must use every asset, and copy none.
  const blocks = Array.from(
    skill.matchAll(/^ *```\w+\n(.*?)^ *```$/gms),
    (match) => match[1] ?? '',
  );
  for (const file of assets) {
    if (!named.has(file)) {
      problems.push(
        `The skill does not use assets/${file}: tell the agent to copy it from the package.`,
      );
    }
    const text = read(root, 'assets', file);
    if (blocks.some((block) => isCopy(block, text))) {
      problems.push(
        `The skill repeats the text of assets/${file}: remove the code block, and copy the file from the package.`,
      );
    }
  }
  return problems;
}
