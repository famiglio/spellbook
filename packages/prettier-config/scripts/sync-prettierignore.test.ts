/**
 * @file Tests the sync-prettierignore script, with a temporary folder.
 */

import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { prettierIgnoreFile } from '../src/prettierignore.ts';
import { run } from './sync-prettierignore.ts';

describe('sync-prettierignore', () => {
  let root: string;
  let file: string;

  beforeEach(() => {
    root = mkdtempSync(path.join(tmpdir(), 'sync-prettierignore-'));
    file = path.join(root, 'assets', '.prettierignore');
    vi.spyOn(console, 'log').mockReturnValue();
    vi.spyOn(console, 'error').mockReturnValue();
  });

  afterEach(() => {
    rmSync(root, { recursive: true });
  });

  it('reports a missing file without --fix, and does not create it', () => {
    expect(run([], file)).toBe(1);
    expect(existsSync(file)).toBe(false);
  });

  it('reports an outdated file without --fix, and keeps it', () => {
    mkdirSync(path.dirname(file));
    writeFileSync(file, 'old\n');

    expect(run([], file)).toBe(1);
    expect(readFileSync(file, 'utf8')).toBe('old\n');
    expect(console.error).toHaveBeenCalledWith(
      'Run this script again with --fix to update.',
    );
  });

  it('writes the generated patterns with --fix, and then passes', () => {
    expect(run(['--fix'], file)).toBe(0);
    expect(readFileSync(file, 'utf8')).toBe(prettierIgnoreFile);
    expect(run([], file)).toBe(0);
  });

  it('refuses an unknown flag', () => {
    expect(() => run(['--update'], file)).toThrow('--update');
  });
});
