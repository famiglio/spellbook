#!/usr/bin/env node
/**
 * @file Executable of the `spellbookx` and `sbx` commands.
 */

import { run } from './run.js';

process.exitCode = run(process.argv.slice(2));
