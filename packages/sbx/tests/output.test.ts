/**
 * @file Tests for the colored, emoji-prefixed output.
 */

import { afterEach, describe, expect, it } from 'vitest';

import {
  formatHelp,
  formatMessage,
  HELP_TEXT,
  init,
  MESSAGE_STYLES,
  run,
} from '../src/index.js';
import {
  createChalk,
  createContext,
  createProject,
  removeProjects,
} from './helpers.js';

const plain = createChalk(0);
const colored = createChalk(1);

afterEach(removeProjects);

describe('formatMessage', () => {
  it('writes the emoji of the kind before the text', () => {
    expect(formatMessage(plain, 'created', 'Created a.js')).toBe(
      `${MESSAGE_STYLES.created.emoji} Created a.js\n`,
    );
  });

  it('colors the text', () => {
    expect(formatMessage(colored, 'error', 'oops')).toBe(
      `❌ ${colored.red('oops')}\n`,
    );
  });

  it('gives each kind an emoji', () => {
    for (const { emoji } of Object.values(MESSAGE_STYLES)) {
      expect(emoji).not.toBe('');
    }
  });
});

describe('formatHelp', () => {
  it('makes the headings bold', () => {
    const help = formatHelp(colored, HELP_TEXT);

    expect(help).toContain(colored.bold('Usage:'));
    expect(help).toContain(colored.bold('Options:'));
  });

  it('changes nothing without colors', () => {
    expect(formatHelp(plain, HELP_TEXT)).toBe(HELP_TEXT);
  });
});

describe('colored output of the commands', () => {
  it('colors the help', () => {
    const context = createContext(process.cwd(), 0, 1);

    expect(run([], context)).toBe(0);
    expect(context.out()).toContain(colored.bold('Commands:'));
  });

  it('colors the messages of init, with a summary', () => {
    const root = createProject({
      'package.json': { packageManager: 'pnpm@10' },
    });
    const context = createContext(root, 0, 1);

    expect(init(['eslint', '--skip-install'], context)).toBe(0);
    expect(context.out()).toBe(
      `✨ ${colored.green(`Created ${colored.bold('eslint.config.mjs')}`)}\n` +
        `🪄 ${colored.magenta('Done: 1 created')}\n`,
    );
  });

  it('writes errors in red to the standard error', () => {
    const root = createProject({});
    const context = createContext(root, 0, 1);

    expect(init(['eslint'], context)).toBe(1);
    expect(context.err()).toBe(
      `❌ ${colored.red(`spellbookx init: no package.json in ${root}. Run it in the project root.`)}\n`,
    );
    expect(context.out()).toBe('');
  });
});
