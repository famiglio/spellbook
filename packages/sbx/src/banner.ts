/**
 * @file The banner that `spellbookx` prints above its output in a terminal:
 * the name in big letters, colored with a purple gradient.
 */

import type { ChalkInstance } from 'chalk';

/**
 * The name in the upright `Colossal` figlet font, 79 columns wide. Plain
 * ASCII, rendered once with `figlet` so the package does not need it at run
 * time; a test checks that it still matches. Backslashes and backticks are
 * escaped here.
 */
export const BANNER_WIDE: string = `
                           888 888 888                        888
                           888 888 888                        888
                           888 888 888                        888
.d8888b  88888b.   .d88b.  888 888 88888b.   .d88b.   .d88b.  888  888 888  888
88K      888 "88b d8P  Y8b 888 888 888 "88b d88""88b d88""88b 888 .88P \`Y8bd8P'
"Y8888b. 888  888 88888888 888 888 888  888 888  888 888  888 888888K    X88K
     X88 888 d88P Y8b.     888 888 888 d88P Y88..88P Y88..88P 888 "88b .d8""8b.
 88888P' 88888P"   "Y8888  888 888 88888P"   "Y88P"   "Y88P"  888  888 888  888
         888
         888
         888
`.slice(1, -1);

/**
 * The name in the upright `Big` figlet font, 50 columns wide, for
 * terminals that are too narrow for {@link BANNER_WIDE}.
 */
export const BANNER_NARROW: string = String.raw`
                 _ _ _                 _
                | | | |               | |
  ___ _ __   ___| | | |__   ___   ___ | | ____  __
 / __| '_ \ / _ \ | | '_ \ / _ \ / _ \| |/ /\ \/ /
 \__ \ |_) |  __/ | | |_) | (_) | (_) |   <  >  <
 |___/ .__/ \___|_|_|_.__/ \___/ \___/|_|\_\/_/\_\
     | |
     |_|
`.slice(1, -1);

/**
 * What `spellbookx` does, in one line: the subtitle of the banner and the
 * title of the help.
 */
export const TAGLINE = 'summon your whole toolchain with a single spell';

/**
 * The colors of the gradient, from the first line to the last: the purple
 * and the lavender of the spellbook CLIs.
 */
export const BANNER_COLORS: readonly [string, string] = ['#a855f7', '#c084fc'];

/**
 * Reads the red, green and blue channels of a hex color.
 * @param hex - The color, such as `#a855f7`.
 * @returns The three channels, from `0` to `255`.
 */
function channelsOf(hex: string): number[] {
  return [1, 3, 5].map((start) =>
    Number.parseInt(hex.slice(start, start + 2), 16),
  );
}

/**
 * Measures the widest line of a text.
 * @param art - The text.
 * @returns The length of its longest line.
 */
function widthOf(art: string): number {
  return Math.max(...art.split('\n').map((line) => line.length));
}

/**
 * Mixes two hex colors.
 * @param from - The first color, such as `#a855f7`.
 * @param to - The second color.
 * @param ratio - How much of `to`, from `0` to `1`.
 * @returns The mixed color, as a hex string.
 */
function mix(from: string, to: string, ratio: number): string {
  const [a, b] = [channelsOf(from), channelsOf(to)];
  return `#${a
    .map((value, index) =>
      Math.round(value + ((b[index] ?? value) - value) * ratio)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`;
}

/**
 * Formats the banner for a terminal: the widest font that fits, each line in
 * a color of the purple gradient, and a subtitle with the version.
 * @param chalk - The chalk instance that colors the text. With colors turned
 * off, the banner is plain text.
 * @param columns - The width of the terminal.
 * @param version - The version of the package, shown in the subtitle.
 * @returns The banner, followed by a blank line.
 */
export function formatBanner(
  chalk: ChalkInstance,
  columns: number,
  version: string,
): string {
  const art = widthOf(BANNER_WIDE) <= columns ? BANNER_WIDE : BANNER_NARROW;
  const lines = art.split('\n');
  const [from, to] = BANNER_COLORS;

  const colored = lines.map((line, index) =>
    chalk.bold.hex(mix(from, to, index / Math.max(lines.length - 1, 1)))(line),
  );
  const subtitle = chalk.hex(to)(
    `🧙 ${TAGLINE.charAt(0).toUpperCase()}${TAGLINE.slice(1)} ✨ · v${version}`,
  );

  return `\n${colored.join('\n')}\n${subtitle}\n\n`;
}
