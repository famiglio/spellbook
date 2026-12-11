#!/usr/bin/env node

/**
 * @file Synchronizes a file from source to destination.
 *
 * Usage: `node scripts/sync-files.ts <source> <destination>`
 */

import { copyFileSync, existsSync } from 'node:fs';
import path from 'node:path';

/**
 * Entry point: copies a file from source to destination.
 */
function main(): void {
  const args = process.argv.slice(2);

  if (args.length < 2) {
    console.error(
      'Error: Expected two positional arguments: <source> <destination>',
    );
    console.error('Usage: node scripts/sync-files.ts <source> <destination>');
    process.exit(1);
  }

  const [source, destination] = args;

  if (!existsSync(path.resolve(process.cwd(), source))) {
    console.error(`Error: Source file does not exist: ${source}`);
    process.exit(1);
  }

  try {
    copyFileSync(
      path.resolve(process.cwd(), source),
      path.resolve(process.cwd(), destination),
    );
    console.log(`Copied ${source} -> ${destination}`);
  } catch (error) {
    console.error(`Error copying file: ${error}`);
    process.exit(1);
  }
}

main();
