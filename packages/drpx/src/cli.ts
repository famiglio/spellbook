#!/usr/bin/env node
/**
 * @file Executable of the `drpx` command.
 */

import process from 'node:process';

import { cli } from './run.js';

try {
  await cli(process.argv.slice(2));
} catch (error: unknown) {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`\n✖ Fatal drpx error: ${message}\n`);
  process.exit(1);
}
