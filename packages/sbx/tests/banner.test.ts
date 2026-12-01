/**
 * @file Tests for the banner of `spellbookx`.
 */

import { describe, expect, it } from 'vitest';

import figlet from 'figlet';

import {
  BANNER_NARROW,
  BANNER_WIDE,
  formatBanner,
  getVersion,
  type Prompter,
  run,
  runInteractive,
} from '../src/index.js';
import { createChalk, createContext } from './helpers.js';

/**
 * Renders a text with figlet the way the banner stores it: without trailing
 * spaces and without the last empty line.
 * @param font - The figlet font.
 * @returns The rendered text.
 */
function render(font: 'Colossal' | 'Big'): string {
  const lines = figlet
    .textSync('spellbookx', { font })
    .split('\n')
    .map((line) => line.trimEnd());
  while (lines.at(-1) === '') lines.pop();
  return lines.join('\n');
}

/**
 * The width of the widest line of a text.
 * @param art - The text.
 * @returns The length of its longest line.
 */
function widthOf(art: string): number {
  return Math.max(...art.split('\n').map((line) => line.length));
}

/**
 * A chalk instance with true colors.
 */
const trueColor = createChalk(3);

/**
 * A chalk instance without colors.
 */
const noColor = createChalk(0);

describe('the banner', () => {
  it('is the plain ASCII figlet rendering of the name', () => {
    expect(BANNER_WIDE).toBe(render('Colossal'));
    expect(BANNER_NARROW).toBe(render('Big'));
    for (const art of [BANNER_WIDE, BANNER_NARROW]) {
      expect(art).toMatch(/^[\u{20}-\u{7E}\n]+$/u);
    }
  });

  it('uses the big font when the terminal is wide enough', () => {
    const wide = widthOf(BANNER_WIDE);

    expect(formatBanner(noColor, wide, '1.0.0')).toContain(BANNER_WIDE);
    expect(formatBanner(noColor, wide - 1, '1.0.0')).toContain(BANNER_NARROW);
    expect(widthOf(BANNER_WIDE)).toBeLessThanOrEqual(80);
    expect(widthOf(BANNER_NARROW)).toBeLessThanOrEqual(80);
  });

  it('colors the lines from purple to lavender', () => {
    const lines = formatBanner(trueColor, 120, '1.0.0').trim().split('\n');

    // #a855f7 is 168, 85, 247 and #c084fc is 192, 132, 252.
    expect(lines[0]).toContain('\u{1B}[38;2;168;85;247m');
    expect(lines.at(-2)).toContain('\u{1B}[38;2;192;132;252m');
  });

  it('shows the version, and plain text without colors', () => {
    const banner = formatBanner(noColor, 120, '1.2.3');

    expect(banner).toContain(
      '🧙 Summon your whole toolchain with a single spell ✨ · v1.2.3',
    );
    expect(banner).not.toContain('\u{1B}[');
  });
});

describe('printing the banner', () => {
  it('prints it above the help and the commands in a terminal', () => {
    const context = { ...createContext(), columns: 120 };

    expect(run(['--help'], context)).toBe(0);
    expect(context.out()).toContain(BANNER_WIDE.split('\n', 3)[2]);
    expect(context.out()).toContain(`v${getVersion()}`);
    expect(
      context.out().indexOf(BANNER_WIDE.split('\n', 3)[2] ?? ''),
    ).toBeLessThan(context.out().indexOf('Usage:'));
  });

  it('prints it before the interactive installer', async () => {
    const context = { ...createContext(), columns: 120, isInteractive: true };
    const cancel = Symbol('cancel');
    const prompter: Prompter = {
      intro: () => {
        expect(context.out()).toContain(`v${getVersion()}`);
      },
      outro: () => {},
      cancel: () => {},
      isCancel: (value): value is symbol => value === cancel,
      multiselect: () => Promise.resolve(cancel),
      confirm: () => Promise.resolve(false),
    };

    expect(await runInteractive(['init'], context, prompter)).toBe(1);
  });

  it.each([
    ['the version', ['--version']],
    ['an unknown command', ['nope']],
    ['init', ['init', 'nope']],
  ])('prints it before %s', (_, args) => {
    const context = { ...createContext(), columns: 120 };

    run(args, context);
    expect(context.out()).toMatch(/^\n.*888 888 888/);
    expect(context.out().match(/888 888 888/g)?.length).toBeGreaterThan(0);
  });

  it.each([['--help'], ['init', '--help'], ['nope']])(
    'shows the tagline once with %s',
    (...args) => {
      const context = { ...createContext(), columns: 120 };

      run(args, context);
      const output = context.out() + context.err();
      expect(output.match(/summon your whole toolchain/gi)).toHaveLength(1);
    },
  );

  it('prints it once', () => {
    const context = { ...createContext(), columns: 120 };

    expect(run(['init', '--help'], context)).toBe(0);
    expect(context.out().match(/Summon your whole toolchain/g)).toHaveLength(1);
  });

  it('prints nothing more when the output is not a terminal', () => {
    const pipe = createContext();

    expect(run(['--version'], pipe)).toBe(0);
    expect(pipe.out()).toBe(`${getVersion()}\n`);
  });

  it('does not repeat the tagline above the help', () => {
    const terminal = { ...createContext(), columns: 120 };
    expect(run(['--help'], terminal)).toBe(0);
    expect(terminal.out().match(/summon your whole toolchain/gi)).toHaveLength(
      1,
    );
    expect(terminal.out()).toContain('Usage:');

    const pipe = createContext();
    expect(run(['--help'], pipe)).toBe(0);
    expect(pipe.out()).toMatch(
      /^🧙 spellbookx: summon your whole toolchain with a single spell\n/,
    );
  });
});
