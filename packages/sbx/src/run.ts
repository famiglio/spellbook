/**
 * @file Argument parsing and dispatch for the `spellbookx` command.
 */

import { readFileSync } from 'node:fs';
import { parseArgs } from 'node:util';

import { formatBanner, TAGLINE } from './banner.js';
import { init, parseInitArgs } from './commands/init.js';
import {
  initInteractive,
  type Prompter,
  shouldPromptInit,
} from './commands/init-interactive.js';
import { type Context, processContext } from './context.js';
import { formatHelp, formatMessage } from './output.js';

/**
 * Name of the command, as installed by the package.
 */
export const COMMAND_NAME = 'spellbookx';

/**
 * Short alias of the command.
 */
export const COMMAND_ALIAS = 'sbx';

/**
 * Text printed by `spellbookx --help`.
 */
export const HELP_TEXT: string = `🧙 ${COMMAND_NAME}: ${TAGLINE}

Usage: ${COMMAND_NAME} <command> [options]
       ${COMMAND_ALIAS} <command> [options]

Commands:
  init [tool...]  Set up the spellbook configuration of one or more tools,
                  or choose them interactively when none is named

Options:
  -h, --help     Show this help and exit
  -v, --version  Show the version and exit

Run "${COMMAND_NAME} <command> --help" for the options of a command.
`;

/**
 * The commands, keyed by name.
 */
const COMMANDS: Readonly<
  Record<string, (args: readonly string[], context: Context) => number>
> = { init };

/**
 * Reads the version of the package from its `package.json`.
 * @returns The version, for example `1.2.3`.
 */
export function getVersion(): string {
  const packageJson = JSON.parse(
    readFileSync(new URL('../package.json', import.meta.url), 'utf8'),
  ) as { version: string };

  return packageJson.version;
}

/**
 * Runs the command with the given arguments.
 * @param args - The arguments, without the Node.js and script paths.
 * @param context - The environment: the working folder, where to write the
 * output and how to run other programs.
 * @returns The exit code: `0` on success, `1` on an error.
 */
export function run(
  args: readonly string[],
  context: Context = processContext(),
): number {
  // Every command starts with the banner, in a terminal.
  printBanner(context);

  const [name, ...rest] = args;
  const command = name === undefined ? undefined : COMMANDS[name];
  if (command) return command(rest, context);

  let values: { help?: boolean; version?: boolean };

  try {
    ({ values } = parseArgs({
      args: [...args],
      options: {
        help: { type: 'boolean', short: 'h' },
        version: { type: 'boolean', short: 'v' },
      },
      strict: true,
    }));
  } catch (error) {
    const message = (error as Error).message.startsWith('Unexpected argument')
      ? `unknown command '${name}'`
      : (error as Error).message;
    // `sbx --auto` most likely means `sbx init --auto`.
    const hint = isInitOption(args)
      ? `\nDid you mean ${context.chalk.bold(`${COMMAND_NAME} init ${args.join(' ')}`)}?\n`
      : '';
    context.stderr(
      `${formatMessage(context.chalk, 'error', `${COMMAND_NAME}: ${message}`)}${hint}\n${helpFor(context)}`,
    );
    return 1;
  }

  if (values.version) {
    context.stdout(`${getVersion()}\n`);
    return 0;
  }

  context.stdout(helpFor(context));
  return 0;
}

/**
 * Checks whether arguments given without a command are options of `init`,
 * such as `--auto` or `--dry-run`.
 * @param args - The arguments, without a command.
 * @returns `true` when they parse as the options of `init`.
 */
function isInitOption(args: readonly string[]): boolean {
  if (!args[0]?.startsWith('-')) return false;
  try {
    parseInitArgs(args);
    return true;
  } catch {
    return false;
  }
}

/**
 * Formats the help of `spellbookx`. After the banner, which already shows the
 * tagline, the help leaves out its title.
 * @param context - The environment of the command.
 * @returns The formatted help.
 */
function helpFor(context: Context): string {
  const text = hasBanner(context)
    ? HELP_TEXT.slice(HELP_TEXT.indexOf('\n\n') + 2)
    : HELP_TEXT;
  return formatHelp(context.chalk, text);
}

/**
 * Checks whether the commands print the banner: only when the output is a
 * terminal. Pipes, files and CI get no banner, so that, for example,
 * `$(sbx --version)` captures only the version.
 * @param context - The environment of the command.
 * @returns `true` when the output is a terminal.
 */
export function hasBanner(context: Context): boolean {
  return context.columns !== undefined;
}

/**
 * Prints the banner when the output is a terminal (see {@link hasBanner}).
 * @param context - The environment of the command.
 */
export function printBanner(context: Context): void {
  if (context.columns === undefined) return;
  context.stdout(formatBanner(context.chalk, context.columns, getVersion()));
}

/**
 * Runs the command like {@link run}, and starts the interactive installer
 * for `init` without tools when someone can answer the questions. This is
 * what the `spellbookx` executable runs.
 * @param args - The arguments, without the Node.js and script paths.
 * @param context - The environment of the command.
 * @param prompter - The questions of the installer; `@clack/prompts` by
 * default.
 * @returns The exit code: `0` on success, `1` on an error or when the user
 * cancels.
 */
export async function runInteractive(
  args: readonly string[],
  context: Context = processContext(),
  prompter?: Prompter,
): Promise<number> {
  const [name, ...rest] = args;
  if (name === 'init' && shouldPromptInit(rest, context)) {
    printBanner(context);
    return initInteractive(rest, context, prompter);
  }
  return run(args, context);
}
