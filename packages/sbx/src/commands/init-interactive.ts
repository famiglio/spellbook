/**
 * @file The interactive installer of `spellbookx init`: when no tool is
 * named, it asks which tools to set up and how, then runs `init` with the
 * answers.
 */

import * as clack from '@clack/prompts';

import { DISTINCT_TOOLS } from '../auto.js';
import type { Context } from '../context.js';
import { type ToolName, TOOLS } from '../tools.js';
import { init, parseInitArgs } from './init.js';

/**
 * One choice of a multiple-choice question.
 */
export interface PromptOption {
  /**
   * The value returned when the choice is selected.
   */
  value: string;
  /**
   * The text shown for the choice.
   */
  label: string;
  /**
   * More details, shown next to the label.
   */
  hint?: string;
}

/**
 * The questions that the installer asks. The default implementation is
 * `@clack/prompts`; tests pass their own answers.
 */
export interface Prompter {
  /**
   * Shows the title of the installer.
   */
  intro: (title: string) => void;
  /**
   * Asks for one or more choices.
   */
  multiselect: (options: {
    message: string;
    options: PromptOption[];
    initialValues: string[];
    required: boolean;
  }) => Promise<string[] | symbol>;
  /**
   * Asks a yes or no question.
   */
  confirm: (options: {
    message: string;
    initialValue: boolean;
  }) => Promise<boolean | symbol>;
  /**
   * Checks whether an answer means that the user cancelled, for example with
   * Ctrl+C.
   */
  isCancel: (value: unknown) => value is symbol;
  /**
   * Shows that the installer was cancelled.
   */
  cancel: (message: string) => void;
  /**
   * Shows a closing message, before `init` runs.
   */
  outro: (message: string) => void;
}

/**
 * The tools that the installer offers. `cz` is left out: it sets up the same
 * files as `czg`.
 */
export const INTERACTIVE_TOOLS: readonly ToolName[] = DISTINCT_TOOLS;

/**
 * Lists the tools that copy files from their installed packages, and so
 * cannot be set up without installing them.
 * @param names - The chosen tools.
 * @returns The tools among `names` that need their packages installed.
 */
export function toolsThatNeedInstall(names: readonly string[]): string[] {
  return names.filter((name) =>
    TOOLS[name as ToolName].files.some(
      ({ source }) => 'copyFrom' in source || 'exportFrom' in source,
    ),
  );
}

/**
 * Checks whether `spellbookx init` should start the installer: no tool is
 * named, help is not asked for, and someone can answer the questions.
 * @param args - The arguments after `init`.
 * @param context - The environment of the command.
 * @returns `true` when the installer should start.
 */
export function shouldPromptInit(
  args: readonly string[],
  context: Context,
): boolean {
  if (!context.isInteractive) return false;
  try {
    const { values, positionals } = parseInitArgs(args);
    return positionals.length === 0 && !values.help && !values.auto;
  } catch {
    // Let `init` report the invalid arguments.
    return false;
  }
}

/**
 * Runs the interactive installer of `spellbookx init`: asks which tools to
 * set up, whether to install the packages and whether to overwrite existing
 * files, then runs `init` with the answers. An option passed on the command
 * line, such as `--force`, is not asked again.
 * @param args - The arguments after `init`, without tools.
 * @param context - The environment of the command.
 * @param prompter - The questions; `@clack/prompts` by default.
 * @returns The exit code of `init`, or `1` when the user cancels.
 */
export async function initInteractive(
  args: readonly string[],
  context: Context,
  prompter: Prompter = clack,
): Promise<number> {
  const { values } = parseInitArgs(args);
  const cancel = () => {
    prompter.cancel('Nothing was changed.');
    return 1;
  };

  prompter.intro('🧙 spellbookx init');

  const tools = await prompter.multiselect({
    message: 'Which tools do you want to set up?',
    options: INTERACTIVE_TOOLS.map((name) => ({
      value: name,
      label: name,
      hint: TOOLS[name].description,
    })),
    initialValues: [...INTERACTIVE_TOOLS],
    required: true,
  });
  if (prompter.isCancel(tools)) return cancel();

  const flags: string[] = [];

  if (values['skip-install']) {
    flags.push('--skip-install');
  } else {
    const needInstall = toolsThatNeedInstall(tools);
    const install = await prompter.confirm({
      message:
        needInstall.length > 0
          ? `Install the packages now? ${needInstall.join(', ')} cannot be set up without them.`
          : 'Install the packages now?',
      initialValue: true,
    });
    if (prompter.isCancel(install)) return cancel();
    if (!install) flags.push('--skip-install');
  }

  if (values.force) {
    flags.push('--force');
  } else {
    const force = await prompter.confirm({
      message:
        'Overwrite existing configuration files, and use the spellbook values where a merged value differs?',
      initialValue: false,
    });
    if (prompter.isCancel(force)) return cancel();
    if (force) flags.push('--force');
  }

  if (values['dry-run']) flags.push('--dry-run');

  const initArgs = [...tools, ...flags];
  prompter.outro(`Running spellbookx init ${initArgs.join(' ')}`);
  return init(initArgs, context);
}
