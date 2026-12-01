/**
 * @file Tests for the `spellbookx` command.
 */

import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import { getVersion, HELP_TEXT, INIT_HELP_TEXT, run } from '../src/index.js';
import { createContext } from './helpers.js';

/**
 * Reads the `package.json` of the package.
 * @returns The parsed file.
 */
function readPackageJson(): { version: string; bin: Record<string, string> } {
  return JSON.parse(
    readFileSync(new URL('../package.json', import.meta.url), 'utf8'),
  ) as { version: string; bin: Record<string, string> };
}

describe('@famiglio/sbx', () => {
  it('prints the help when it has no arguments', () => {
    const context = createContext();

    expect(run([], context)).toBe(0);
    expect(context.out()).toBe(HELP_TEXT);
    expect(context.err()).toBe('');
  });

  it.each(['--help', '-h'])('prints the help with %s', (flag) => {
    const context = createContext();

    expect(run([flag], context)).toBe(0);
    expect(context.out()).toBe(HELP_TEXT);
  });

  it('lists the init command in the help', () => {
    expect(HELP_TEXT).toContain('init [tool...]');
  });

  it.each(['--version', '-v'])('prints the version with %s', (flag) => {
    const context = createContext();

    expect(run([flag], context)).toBe(0);
    expect(context.out()).toBe(`${getVersion()}\n`);
  });

  it('reads the version from package.json', () => {
    expect(getVersion()).toBe(readPackageJson().version);
  });

  it('fails with exit code 1 on an unknown option', () => {
    const context = createContext();

    expect(run(['--nope'], context)).toBe(1);
    expect(context.out()).toBe('');
    expect(context.err()).toContain("Unknown option '--nope'");
    expect(context.err()).toContain(HELP_TEXT);
  });

  it('fails with exit code 1 on an unknown command', () => {
    const context = createContext();

    expect(run(['nope'], context)).toBe(1);
    expect(context.err()).toContain("unknown command 'nope'");
  });

  it('passes the remaining arguments to the command', () => {
    const context = createContext();

    expect(run(['init', '--help'], context)).toBe(0);
    expect(context.out()).toBe(INIT_HELP_TEXT);
  });

  it('installs the spellbookx and sbx commands', () => {
    expect(readPackageJson().bin).toEqual({
      sbx: './dist/cli.js',
      spellbookx: './dist/cli.js',
    });
  });

  it('suggests init for the options of init', () => {
    const context = createContext();

    expect(run(['--auto', '--dry-run'], context)).toBe(1);
    expect(context.err()).toContain("Unknown option '--auto'");
    expect(context.err()).toContain(
      'Did you mean spellbookx init --auto --dry-run?',
    );
  });

  it('suggests nothing for options that init does not know', () => {
    const context = createContext();

    expect(run(['--nope'], context)).toBe(1);
    expect(context.err()).not.toContain('Did you mean');
  });
});
