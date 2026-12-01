#!/usr/bin/env node
/**
 * @file Executable of the `spellbookx` and `sbx` commands.
 */

import { ignoreClosedPipe } from './context.js';
import { runInteractive } from './run.js';

ignoreClosedPipe(process.stdout);
ignoreClosedPipe(process.stderr);

process.exitCode = await runInteractive(process.argv.slice(2));
