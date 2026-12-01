/**
 * @file The `spellbookx init` command: installs the spellbook configurations
 * of the chosen tools and creates their configuration files.
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { parseArgs } from 'node:util';

import { chooseAutoTools } from '../auto.js';
import type { Context } from '../context.js';
import { formatHelp, formatMessage, type MessageKind } from '../output.js';
import {
  getExecCommand,
  getInstallCommand,
  getPackageManager,
} from '../package-manager.js';
import {
  combinePnpmSettings,
  findPnpmWorkspace,
  mergePnpmSettings,
  PNPM_WORKSPACE_FILE,
} from '../pnpm-workspace.js';
import {
  type GenerateOptions,
  isToolName,
  type Tool,
  TOOL_NAMES,
  type ToolFile,
  TOOLS,
} from '../tools.js';

/**
 * Text printed by `spellbookx init --help`.
 */
export const INIT_HELP_TEXT: string = `Usage: spellbookx init [tool...] [options]

Installs the spellbook configuration of each tool and creates its
configuration files in the current folder. Existing files are kept, except
.editorconfig, .prettierignore, lefthook.yml, the .vscode/ files and the
scripts of package.json, which are merged: what is missing is added.

Tools:
  ${TOOL_NAMES.join(', ')}
  (cz and czg are the same tool)

Without tools, in a terminal, init asks which tools to set up, whether to
install the packages and whether to overwrite existing files.

Options:
  -f, --force         Overwrite configuration files that already exist, and
                      use the package values when a merged value differs
      --skip-install  Create the files without installing the packages
  -n, --dry-run       Show what would be installed, created and merged,
                      without changing anything
  -a, --auto          Set up every tool that fits the project, without
                      asking: all of them, except lefthook outside a Git
                      repository
  -h, --help          Show this help and exit
`;

/**
 * Reads the `package.json` of the project.
 * @param cwd - The project folder.
 * @returns The parsed file, or `undefined` if it is missing or invalid.
 */
function readPackageJson(cwd: string): Record<string, unknown> | undefined {
  try {
    return JSON.parse(
      readFileSync(path.join(cwd, 'package.json'), 'utf8'),
    ) as Record<string, unknown>;
  } catch {
    return undefined;
  }
}

/**
 * Finds a file of the project that already does the job of a tool file.
 * @param file - The tool file.
 * @param cwd - The project folder.
 * @param packageJson - The `package.json` of the project.
 * @returns The file (or `package.json` field) that already exists, or
 * `undefined` if there is none.
 */
function findExisting(
  file: ToolFile,
  cwd: string,
  packageJson: Record<string, unknown>,
): string | undefined {
  const candidates = [
    file.path,
    ...(file.mergeInto ?? []),
    ...file.alternatives,
  ];
  const existing = candidates.find((name) => existsSync(path.join(cwd, name)));
  if (existing) return existing;

  if (
    file.packageJsonField &&
    Object.hasOwn(packageJson, file.packageJsonField)
  ) {
    return `the "${file.packageJsonField}" field of package.json`;
  }

  return undefined;
}

/**
 * Finds a package in the `node_modules` folders of a project, from `cwd` up
 * to the root of the file system.
 *
 * Unlike `require.resolve`, it does not look in `NODE_PATH` or in the global
 * folders. pnpm sets `NODE_PATH` for the binaries that it runs, so
 * `require.resolve` could find another copy of the package than the one that
 * the project installed.
 * @param cwd - The project folder.
 * @param packageName - The name of the package, for example
 * `@famiglio/editorconfig`.
 * @returns The folder of the package, or `undefined` if it is not installed.
 */
function findInstalledPackage(
  cwd: string,
  packageName: string,
): string | undefined {
  let dir = path.resolve(cwd);

  for (;;) {
    const candidate = path.join(dir, 'node_modules', packageName);
    if (existsSync(path.join(candidate, 'package.json'))) return candidate;

    const parent = path.dirname(dir);
    if (parent === dir) return undefined;
    dir = parent;
  }
}

/**
 * Thrown when a tool file is copied from a package that is not installed.
 */
class PackageNotInstalledError extends Error {
  /**
   * The package that is missing.
   */
  readonly packageName: string;

  /**
   * Creates the error.
   * @param packageName - The package that is missing.
   */
  constructor(packageName: string) {
    super(
      `${packageName} is not installed. Install it, or run the command without --skip-install.`,
    );
    this.name = 'PackageNotInstalledError';
    this.packageName = packageName;
  }
}

/**
 * Reads the content of a tool file.
 * @param file - The tool file.
 * @param cwd - The project folder, where the packages are installed.
 * @param options - What a generated file depends on.
 * @returns The content of the file.
 */
function readContent(
  file: ToolFile,
  cwd: string,
  options: GenerateOptions,
): string {
  const { source } = file;
  if ('content' in source) return source.content;
  if ('generate' in source) return source.generate(options);

  const specifier =
    'copyFrom' in source ? source.copyFrom : source.exportFrom.module;
  const packageName = specifier.split('/').slice(0, 2).join('/');
  const packageDir = findInstalledPackage(cwd, packageName);
  let resolved: string | undefined;

  if (packageDir) {
    // Resolve from inside the package, which refers to itself through its
    // `exports`, so that the copy installed in the project is used.
    const require = createRequire(path.join(packageDir, 'package.json'));
    try {
      resolved = require.resolve(specifier);
    } catch {
      resolved = undefined;
    }
  }

  if (!resolved) throw new PackageNotInstalledError(packageName);

  if ('copyFrom' in source) return readFileSync(resolved, 'utf8');

  // Node.js 22 and later can require ECMAScript modules synchronously.
  const require = createRequire(path.join(cwd, 'package.json'));
  const module = require(resolved) as Record<string, unknown>;
  const content = module[source.exportFrom.name];
  if (typeof content !== 'string') {
    throw new TypeError(
      `${specifier} does not export a string named ${source.exportFrom.name}`,
    );
  }

  return content;
}

/**
 * Runs `spellbookx init`.
 * @param args - The arguments after `init`.
 * @param context - The environment of the command.
 * @returns The exit code: `0` on success, `1` on an error.
 */
export function init(args: readonly string[], context: Context): number {
  const { cwd, stdout, stderr, exec, chalk } = context;
  const say = (kind: MessageKind, text: string) =>
    (kind === 'error' ? stderr : stdout)(formatMessage(chalk, kind, text));
  const help = formatHelp(chalk, INIT_HELP_TEXT);
  const fail = (message: string, isHelpShown = false) => {
    say('error', `spellbookx init: ${message}`);
    if (isHelpShown) stderr(`\n${help}`);
    return 1;
  };

  let parsed: ReturnType<typeof parseInitArgs>;
  try {
    parsed = parseInitArgs(args);
  } catch (error) {
    return fail((error as Error).message, true);
  }

  const { values } = parsed;
  let { positionals } = parsed;

  if (values.help) {
    stdout(help);
    return 0;
  }

  if (values.auto) {
    if (positionals.length > 0) {
      return fail('name the tools or pass --auto, not both', true);
    }
    const { tools: autoTools, skipped } = chooseAutoTools(cwd);
    positionals = autoTools;
    say('install', `Setting up ${chalk.bold(autoTools.join(', '))}`);
    for (const { name, reason } of skipped) {
      say('skipped', `Skipped ${chalk.bold(name)}: ${reason}`);
    }
  }

  const isDryRun = values['dry-run'] === true;
  /**
   * Picks the verb of a message: what happened, or with --dry-run, what
   * would happen.
   * @param done - The verb of a normal run, for example `Created`.
   * @param planned - The verb of a dry run, for example `Would create`.
   * @returns The verb to use.
   */
  const verb = (done: string, planned: string) => (isDryRun ? planned : done);

  const unknown = positionals.filter((name) => !isToolName(name));
  if (unknown.length > 0) {
    return fail(`unknown tool: ${unknown.join(', ')}`, true);
  }
  if (positionals.length === 0) {
    return fail(
      'name at least one tool, pass --auto, or run it in a terminal to choose them',
      true,
    );
  }

  const packageJson = readPackageJson(cwd);
  if (!packageJson) {
    return fail(`no package.json in ${cwd}. Run it in the project root.`);
  }

  // `cz` and `czg` set up the same files, so keep only the first of them.
  const tools: Tool[] = [];
  for (const name of positionals) {
    const tool = TOOLS[name as keyof typeof TOOLS];
    if (tools.every(({ files }) => files !== tool.files)) tools.push(tool);
  }

  const counts = { created: 0, merged: 0, overwrote: 0, kept: 0, skipped: 0 };
  const manager = getPackageManager(cwd);

  // Whether the folder holds a pnpm-workspace.yaml when the install runs,
  // including one that a dry run would create.
  let isWorkspaceRoot = existsSync(path.join(cwd, PNPM_WORKSPACE_FILE));

  // Written before the install, so that pnpm applies them while installing.
  const pnpmSettings = combinePnpmSettings(
    tools.map(({ pnpmSettings: settings }) => settings ?? {}),
  );
  if (manager === 'pnpm' && Object.keys(pnpmSettings).length > 0) {
    const file = findPnpmWorkspace(cwd);
    const name = chalk.bold(path.relative(cwd, file));
    try {
      const isNew = !existsSync(file);
      const current = isNew ? '' : readFileSync(file, 'utf8');
      const merged = mergePnpmSettings(current, pnpmSettings);
      if (merged === current) {
        say('kept', `Kept ${name}: it is already up to date`);
        counts.kept += 1;
      } else {
        if (!isDryRun) writeFileSync(file, merged);
        if (path.dirname(file) === path.resolve(cwd)) isWorkspaceRoot = true;
        say(
          isNew ? 'created' : 'merged',
          `${isNew ? verb('Created', 'Would create') : verb('Merged', 'Would merge')} ${name}`,
        );
        counts[isNew ? 'created' : 'merged'] += 1;
        if (!isDryRun && values['skip-install']) {
          say(
            'install',
            `Run ${chalk.bold('pnpm install')} to apply the new pnpm settings`,
          );
        }
      }
    } catch (error) {
      return fail(
        `could not update ${path.relative(cwd, file)}: ${(error as Error).message}`,
      );
    }
  }

  if (!values['skip-install']) {
    const dependencies = [...new Set(tools.flatMap((t) => t.dependencies))];
    const { command, args: installArgs } = getInstallCommand(
      manager,
      dependencies,
      cwd,
      isWorkspaceRoot,
    );

    say(
      'install',
      `${verb('Installing', 'Would install')} with ${chalk.bold(`${command} ${installArgs.join(' ')}`)}`,
    );
    if (!isDryRun) {
      const code = exec(command, installArgs, cwd);
      if (code !== 0) return fail(`${command} exited with code ${code}`);
    }
  }

  let isFailed = false;
  const generateOptions: GenerateOptions = {
    manager,
    toolNames: new Set(positionals as (keyof typeof TOOLS)[]),
    packageJson,
  };

  for (const tool of tools) {
    for (const file of tool.files) {
      const existing = findExisting(file, cwd, packageJson);
      // The file belongs to a tool that the project does not use.
      if (existing === undefined && file.mergeOnly) continue;

      const mergeTargets = [file.path, ...(file.mergeInto ?? [])];
      const isForce = values.force === true;
      const isMerge =
        existing !== undefined &&
        file.merge !== undefined &&
        mergeTargets.includes(existing);
      const isOverwrite = existing === file.path && !isMerge && isForce;
      const filePath = isMerge && existing ? existing : file.path;
      const name = chalk.bold(filePath);

      if (existing && !isMerge && !isOverwrite) {
        const hint =
          existing === file.path ? ' (use --force to overwrite it)' : '';
        say('skipped', `Skipped ${name}: ${existing} already exists${hint}`);
        counts.skipped += 1;
        continue;
      }

      const kind = isMerge ? 'merged' : isOverwrite ? 'overwrote' : 'created';
      const planned = isMerge
        ? 'Would merge'
        : isOverwrite
          ? 'Would overwrite'
          : 'Would create';

      try {
        const target = path.join(cwd, filePath);
        let incoming: string;
        try {
          incoming = readContent(file, cwd, generateOptions);
        } catch (error) {
          // A dry run installs nothing, but a real run would install the
          // package before it reads the file.
          if (
            !isDryRun ||
            values['skip-install'] ||
            !(error instanceof PackageNotInstalledError)
          ) {
            throw error;
          }
          say(
            kind,
            `${planned} ${name}, from ${error.packageName} once it is installed`,
          );
          counts[kind] += 1;
          continue;
        }

        if (isMerge && file.merge) {
          const current = readFileSync(target, 'utf8');
          const merged = file.merge(current, incoming, { force: isForce });
          if (merged === current) {
            say('kept', `Kept ${name}: it is already up to date`);
            counts.kept += 1;
          } else {
            if (!isDryRun) writeFileSync(target, merged);
            say('merged', `${verb('Merged', 'Would merge')} ${name}`);
            counts.merged += 1;
          }
          continue;
        }

        if (!isDryRun) {
          mkdirSync(path.dirname(target), { recursive: true });
          writeFileSync(target, incoming);
        }
        say(
          kind,
          `${verb(isOverwrite ? 'Overwrote' : 'Created', planned)} ${name}`,
        );
        counts[kind] += 1;
      } catch (error) {
        isFailed = true;
        say(
          'error',
          `spellbookx init: could not ${isMerge ? 'merge' : 'create'} ${filePath}: ${(error as Error).message}`,
        );
      }
    }
  }

  for (const { afterInstall } of tools) {
    if (!afterInstall) continue;
    const { command, args: commandArgs } = getExecCommand(
      manager,
      afterInstall,
    );
    const commandLine = chalk.bold([command, ...commandArgs].join(' '));

    if (values['skip-install']) {
      say('install', `Run ${commandLine} after installing the packages`);
      continue;
    }

    if (isDryRun) {
      say('install', `Would run ${commandLine}`);
      continue;
    }

    say('install', `Running ${commandLine}`);
    const code = exec(command, commandArgs, cwd);
    if (code === 0) {
      continue;
    }

    isFailed = true;
    say('error', `spellbookx init: ${command} exited with code ${code}`);
  }

  const summary = Object.entries(counts)
    .filter(([, count]) => count > 0)
    .map(([kind, count]) => `${count} ${kind}`)
    .join(', ');
  if (isDryRun) {
    say(
      'done',
      `Dry run, nothing was changed${summary ? `. Planned: ${summary}` : ''}`,
    );
  } else if (summary) {
    say('done', `Done: ${summary}`);
  }

  return isFailed ? 1 : 0;
}

/**
 * The parsed arguments of `spellbookx init`.
 */
export interface InitArgs {
  /**
   * The options that were passed.
   */
  values: {
    force?: boolean;
    'skip-install'?: boolean;
    'dry-run'?: boolean;
    auto?: boolean;
    help?: boolean;
  };
  /**
   * The tool names.
   */
  positionals: string[];
}

/**
 * Parses the arguments of `spellbookx init`.
 * @param args - The arguments after `init`.
 * @returns The options and the tool names.
 * @throws {TypeError} When an option is unknown or misused.
 */
export function parseInitArgs(args: readonly string[]): InitArgs {
  return parseArgs({
    args: [...args],
    options: {
      force: { type: 'boolean', short: 'f' },
      'skip-install': { type: 'boolean' },
      'dry-run': { type: 'boolean', short: 'n' },
      auto: { type: 'boolean', short: 'a' },
      help: { type: 'boolean', short: 'h' },
    },
    allowPositionals: true,
    strict: true,
  });
}
