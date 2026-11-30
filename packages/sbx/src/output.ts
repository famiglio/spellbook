/**
 * @file Colored, emoji-prefixed messages of the commands.
 */

import type { ChalkInstance } from 'chalk';

/**
 * The kinds of messages.
 */
export type MessageKind =
  | 'install'
  | 'created'
  | 'merged'
  | 'overwrote'
  | 'kept'
  | 'skipped'
  | 'done'
  | 'error';

/**
 * The emoji and the color of a kind of message.
 */
export interface MessageStyle {
  /**
   * The emoji written before the message.
   */
  emoji: string;
  /**
   * The chalk color of the message.
   */
  color: 'cyan' | 'green' | 'yellow' | 'gray' | 'magenta' | 'red';
}

/**
 * The emoji and the color of each kind of message.
 */
export const MESSAGE_STYLES: Readonly<Record<MessageKind, MessageStyle>> = {
  install: { emoji: '📦', color: 'cyan' },
  created: { emoji: '✨', color: 'green' },
  merged: { emoji: '🔀', color: 'green' },
  overwrote: { emoji: '♻️', color: 'yellow' },
  kept: { emoji: '👌', color: 'gray' },
  skipped: { emoji: '⏭️', color: 'yellow' },
  done: { emoji: '🪄', color: 'magenta' },
  error: { emoji: '❌', color: 'red' },
};

/**
 * Formats a message as one line: the emoji and the colored text.
 * @param chalk - The chalk instance that colors the text.
 * @param kind - Decides the emoji and the color.
 * @param text - The message. It can hold text already styled with `chalk`, such
 * as a bold file name.
 * @returns The line, with a final newline.
 */
export function formatMessage(
  chalk: ChalkInstance,
  kind: MessageKind,
  text: string,
): string {
  const { emoji, color } = MESSAGE_STYLES[kind];
  return `${emoji} ${chalk[color](text)}\n`;
}

/**
 * Formats a help text: the `Usage:`, `Commands:`, `Tools:` and `Options:`
 * headings are bold.
 * @param chalk - The chalk instance that colors the text.
 * @param text - A help text, such as the one of `spellbookx` or of `init`.
 * @returns The formatted help text.
 */
export function formatHelp(chalk: ChalkInstance, text: string): string {
  return text.replaceAll(/^(?:Usage|Commands|Tools|Options):/gm, (heading) =>
    chalk.bold(heading),
  );
}
