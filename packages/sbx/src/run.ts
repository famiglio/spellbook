/**
 * @file Argument parsing and dispatch for the `spellbookx` command.
 */

import { readFileSync } from 'node:fs';
import { parseArgs } from 'node:util';

import { init } from './commands/init.js';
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
export const HELP_TEXT: string = `🧙 ${COMMAND_NAME}: the spellbook command-line interface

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
    context.stderr(
      `${formatMessage(context.chalk, 'error', `${COMMAND_NAME}: ${message}`)}\n${formatHelp(context.chalk, HELP_TEXT)}`,
    );
    return 1;
  }

  if (values.version) {
    context.stdout(`${getVersion()}\n`);
    return 0;
  }

  context.stdout(formatHelp(context.chalk, HELP_TEXT));
  return 0;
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
  return name === 'init' && shouldPromptInit(rest, context)
    ? initInteractive(rest, context, prompter)
    : run(args, context);
}
