/**
 * @file Synchronizes one or more source files or directories to target directories.
 */

import { cp, glob, mkdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { parseArgs } from 'node:util';

const GLOB_PATTERN_REGEX = /[*?[\]{}]/;

/**
 * Checks if a filesystem path exists and returns its stats, or null if not found.
 *
 * @param targetPath - Path to inspect.
 * @returns File stats if the path exists, otherwise null.
 */
async function safeStat(targetPath: string) {
  try {
    return await stat(targetPath);
  } catch {
    return null;
  }
}

/**
 * Resolves a list of source paths or glob patterns into existing filesystem paths.
 *
 * @param patterns - Source paths or glob patterns.
 * @returns Deduplicated list of resolved existing paths.
 */
async function resolveSources(patterns: readonly string[]): Promise<string[]> {
  const sources = new Set<string>();

  for (const pattern of patterns) {
    let isMatchedAny = false;

    for await (const match of glob(pattern)) {
      isMatchedAny = true;
      sources.add(path.resolve(match));
    }

    if (isMatchedAny || GLOB_PATTERN_REGEX.test(pattern)) {
      continue;
    }

    const resolved = path.resolve(pattern);
    const stats = await safeStat(resolved);
    if (!stats) {
      throw new Error(`Source path does not exist: ${pattern}`);
    }
    sources.add(resolved);
  }

  return [...sources];
}

/**
 * Resolves target directory paths or glob patterns into destination directories.
 *
 * @param patterns - Target directory paths or glob patterns.
 * @returns Deduplicated list of resolved destination directory paths.
 */
async function resolveTargetDirs(
  patterns: readonly string[],
): Promise<string[]> {
  const directories = new Set<string>();

  for (const pattern of patterns) {
    let isMatchedAny = false;

    for await (const match of glob(pattern)) {
      isMatchedAny = true;
      const resolved = path.resolve(match);
      const stats = await safeStat(resolved);
      if (stats?.isDirectory()) {
        directories.add(resolved);
      }
    }

    if (isMatchedAny || GLOB_PATTERN_REGEX.test(pattern)) {
      continue;
    }

    directories.add(path.resolve(pattern));
  }

  return [...directories];
}

/**
 * Synchronizes multiple source files or directories into all target directories.
 *
 * @param sourcePatterns - Source file/directory paths or glob patterns.
 * @param targetPatterns - Destination directory paths or glob patterns.
 * @returns A promise that resolves when all copy operations complete.
 */
async function syncEntries(
  sourcePatterns: readonly string[],
  targetPatterns: readonly string[],
): Promise<void> {
  const [sources, targetDirs] = await Promise.all([
    resolveSources(sourcePatterns),
    resolveTargetDirs(targetPatterns),
  ]);

  if (sources.length === 0) {
    console.warn('No source files or directories matched.');
    return;
  }

  if (targetDirs.length === 0) {
    console.warn('No destination directories matched.');
    return;
  }

  const operations: Array<{ source: string; destination: string }> = [];

  for (const source of sources) {
    const entryName = path.basename(source);

    for (const targetDir of targetDirs) {
      const destination = path.join(targetDir, entryName);
      const isSelfOrNested =
        destination === source ||
        destination.startsWith(`${source}${path.sep}`);

      if (isSelfOrNested) {
        continue;
      }

      operations.push({ source, destination });
    }
  }

  // Copies run concurrently, so two sources with the same name in one target
  // would race, and the result would depend on which copy finished last.
  const sourceByDestination = new Map<string, string>();
  for (const { source, destination } of operations) {
    const previous = sourceByDestination.get(destination);
    if (previous !== undefined && previous !== source) {
      throw new Error(
        `Sources ${previous} and ${source} both copy to ${destination}.`,
      );
    }
    sourceByDestination.set(destination, source);
  }

  await Promise.all(
    operations.map(async ({ source, destination }) => {
      await mkdir(path.dirname(destination), { recursive: true });
      await cp(source, destination, { recursive: true, force: true });
      console.log(`Synced: ${source} -> ${destination}`);
    }),
  );
}

const { values } = parseArgs({
  options: {
    from: { type: 'string', short: 'f', multiple: true },
    to: { type: 'string', short: 't', multiple: true },
  },
});

if (!values.from?.length || !values.to?.length) {
  console.error(
    'Usage: node scripts/sync-files.ts --from <sources...> --to <directories...>',
  );
  process.exit(1);
}

try {
  await syncEntries(values.from, values.to);
} catch (error: unknown) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
