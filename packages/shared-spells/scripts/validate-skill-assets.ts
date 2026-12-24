/**
 * @file Checks that the companion skill of each package agrees with the files
 * that the package publishes in `assets/`. It only checks, and has no `--fix`:
 * the text of a skill is written by hand.
 */

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';

const PACKAGES = path.join(import.meta.dirname, '..', '..');

/**
 * Number of lines in a row that make a code block a copy of an asset. A skill
 * can still show one or two lines, to explain how to change them.
 */
const COPIED_LINES = 3;

/**
 * Lists the files of a folder and of the folders inside it, dotfiles included.
 *
 * @param folder - The path of the folder, which can be missing.
 * @returns The sorted paths, relative to the folder, with `/`.
 */
function listFiles(folder: string): string[] {
  return existsSync(folder)
    ? readdirSync(folder, { recursive: true, withFileTypes: true })
        .filter((entry) => entry.isFile())
        .map((entry) =>
          path
            .relative(folder, path.join(entry.parentPath, entry.name))
            .replaceAll(path.sep, '/'),
        )
        .toSorted((a, b) => a.localeCompare(b))
    : [];
}

/**
 * Reads a file of the repository.
 *
 * @param parts - The parts of its path.
 * @returns The text.
 */
function read(...parts: string[]): string {
  // The paths come from the folders of the repository, and the command line
  // accepts no path.
  // nosec: AIK_ts_generic_path_traversal
  return readFileSync(path.join(...parts), 'utf8');
}

/**
 * Splits a text into its lines that have a letter, without the spaces around
 * them: the indentation changes inside a list, and brackets are in every file.
 *
 * @param text - The content of a file or of a code block.
 * @returns The meaningful ones, in their order.
 */
function meaningfulLines(text: string): string[] {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => /[a-z]/i.test(line));
}

/**
 * Tells if a code block of a skill repeats a part of an asset.
 *
 * @param block - The text of the code block.
 * @param asset - The text of the asset.
 * @returns `true` when some lines in a row are the same.
 */
function isCopy(block: string, asset: string): boolean {
  const lines = meaningfulLines(block);
  const assetLines = meaningfulLines(asset);
  const assetText = `\n${assetLines.join('\n')}\n`;
  // A short asset, such as a tsconfig.json, is copied when all of it is there.
  const size = Math.min(COPIED_LINES, assetLines.length);
  if (size === 0) {
    return false;
  }
  return lines.some((_line, index) => {
    const part = lines.slice(index, index + size);
    return part.length === size && assetText.includes(`\n${part.join('\n')}\n`);
  });
}

/**
 * Compares the skill of one package with its assets.
 *
 * @param root - The folder of the package.
 * @returns The problems, one sentence for each.
 */
export function findProblems(root: string): string[] {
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

/**
 * Checks every package, and prints the result.
 *
 * @param args - The arguments of the command line: there are none.
 * @param packages - The folder of the packages. Tests use a temporary one.
 * @returns The exit code: 1 when a skill and its package disagree.
 */
export function run(
  args: readonly string[],
  packages: string = PACKAGES,
): number {
  parseArgs({ args: [...args], options: {} });
  const names = readdirSync(packages).filter((name) =>
    existsSync(path.join(packages, name, 'package.json')),
  );
  if (names.length === 0) {
    throw new Error(`No package found in ${packages}.`);
  }
  let isFailed = false;
  for (const name of names) {
    const problems = findProblems(path.join(packages, name));
    for (const problem of problems) {
      isFailed = true;
      console.error(`${name}: ${problem}`);
    }
  }
  if (isFailed) {
    return 1;
  }
  console.log(`The skills agree with the assets of ${names.length} packages.`);
  return 0;
}

if (import.meta.main) {
  try {
    process.exitCode = run(process.argv.slice(2));
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  }
}
