#!/usr/bin/env node
/**
 * @file Executable of the `spellbookx` and `sbx` commands.
 */

import { runInteractive } from './run.js';

process.exitCode = await runInteractive(process.argv.slice(2));
