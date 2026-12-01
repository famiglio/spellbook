/**
 * @file Builds a `lefthook.yml` for the tools of a project.
 */

import { isMap, isSeq, parseDocument } from 'yaml';
import type { WorkspacePackageManager } from '@famiglio/shared-spells/discover-workspace-scopes';

import type { Merge } from './merge/types.js';
import { mergeYaml } from './merge/yaml.js';
import { type Command, getExecCommand, LOCK_FILES } from './package-manager.js';

/**
 * Job names of earlier versions, which named each job after its tool, and the
 * names that replace them. The new names are the scripts that run the same
 * check on the whole project, such as `lint:spelling`.
 */
export const LEGACY_JOB_NAMES: Readonly<Record<string, string>> = {
  eslint: 'lint',
  prettier: 'fmt',
  cspell: 'lint:spelling',
  commitlint: 'lint:commit',
};

/**
 * What the generated configuration depends on.
 */
export interface LefthookOptions {
  /**
   * The package manager that runs the tools.
   */
  manager: WorkspacePackageManager;
  /**
   * The tools of the project. Each one gets its job.
   */
  tools: ReadonlySet<'commitlint' | 'cspell' | 'eslint' | 'prettier'>;
}

/**
 * Joins a command into one line.
 * @param command - The command and its arguments.
 * @param command.command - The program, for example `pnpm`.
 * @param command.args - The arguments, for example `['exec', 'eslint']`.
 * @returns The command line, for example `pnpm exec eslint`.
 */
function line({ command, args }: Command): string {
  return [command, ...args].join(' ');
}

/**
 * Quotes a value for YAML with single quotes.
 * @param value - The text to quote.
 * @returns The quoted text, with inner single quotes doubled.
 */
function quote(value: string): string {
  return `'${value.replaceAll("'", "''")}'`;
}

/**
 * Builds the pre-commit job that checks the spelling of the staged files.
 * @param manager - The package manager that runs CSpell.
 * @returns The job, as an item of a `jobs` list.
 */
function spellingJob(manager: WorkspacePackageManager): string {
  const run = line(
    getExecCommand(manager, [
      'cspell',
      '--no-progress',
      '--no-summary',
      '--no-must-find-files',
      '--validate-directives',
      '--show-suggestions',
      '{staged_files}',
    ]),
  );
  return `    - name: 'lint:spelling'
      run: ${quote(run)}
      fail_text: 'Fix the misspelling or add the word to the CSpell dictionary.'`;
}

/**
 * Builds a Lefthook configuration with only the spelling job of the
 * pre-commit hook, to merge into the configuration of a project. It sets
 * nothing else, so the other jobs and settings of the hook stay as they are.
 * @param manager - The package manager that runs CSpell.
 * @returns The YAML content.
 */
export function buildSpellingHook(manager: WorkspacePackageManager): string {
  return `pre-commit:
  jobs:
${spellingJob(manager)}
`;
}

/**
 * Builds the content of a `lefthook.yml` that runs the spellbook tools.
 * @param options - The package manager and the tools.
 * @returns The YAML content.
 */
export function buildLefthookConfig(options: LefthookOptions): string {
  const { manager, tools } = options;
  const run = (...args: string[]) => line(getExecCommand(manager, args));
  const sections: string[] = [
    `# Lefthook configuration
# Documentation: https://lefthook.dev/configuration/
#
# Skip every hook for one command: LEFTHOOK=0 git commit ...
# Skip one job: LEFTHOOK_EXCLUDE=lint:spelling git commit ...

assert_lefthook_installed: true`,
  ];

  const preCommit: string[] = [];
  if (tools.has('eslint')) {
    preCommit.push(`    - name: 'lint'
      run: ${quote(run('eslint', '--no-warn-ignored', '--fix', '{staged_files}'))}
      stage_fixed: true`);
  }
  if (tools.has('prettier')) {
    preCommit.push(`    - name: 'fmt'
      run: ${quote(run('prettier', '--ignore-unknown', '--write', '{staged_files}'))}
      stage_fixed: true`);
  }
  if (tools.has('cspell')) preCommit.push(spellingJob(manager));
  if (preCommit.length > 0) {
    sections.push(`# Fix and check the staged files before each commit. The jobs run in order so
# that Prettier formats what ESLint fixed, and spelling is checked last.
pre-commit:
  piped: true
  jobs:
${preCommit.join('\n')}`);
  }

  if (tools.has('commitlint')) {
    sections.push(`# Check the commit message against the Conventional Commits rules.
commit-msg:
  jobs:
    - name: 'lint:commit'
      run: ${quote(run('commitlint', '--edit', '{1}', '--verbose'))}
      fail_text: 'Use Conventional Commits, for example "feat: add a page".'`);
  }

  const lockFile = LOCK_FILES[manager];
  const install = `${manager} install`;
  sections.push(
    // No pre-push hook: the full lint and the tests belong in CI.
    `# The full lint and the tests run in CI on every pull request and push to main,
# not in a pre-push hook.`,
    `# Reinstall dependencies when a pull or merge changes the lock file.
post-merge:
  jobs:
    - name: 'install'
      files: 'git diff --name-only HEAD@{1} HEAD'
      glob: ${quote(lockFile)}
      run: ${quote(install)}`,
    `# Reinstall dependencies when switching to a branch with a different lock file.
# {1} and {2} are the previous and new HEAD; {3} is 1 for a branch checkout.
post-checkout:
  jobs:
    - name: 'install'
      run: >-
        [ "{3}" != 1 ] || git diff --quiet {1} {2} -- ${lockFile} ||
        ${install}`,
  );

  return `${sections.join('\n\n')}\n`;
}

/**
 * Renames the jobs of an existing Lefthook configuration that still use the
 * names of earlier versions (see {@link LEGACY_JOB_NAMES}), so that a merge
 * updates them instead of adding a second job that runs the same tool. A job
 * is renamed only when its hook has no job with the new name yet. Comments,
 * order and the other fields of the job are kept.
 * @param text - The existing `lefthook.yml`.
 * @returns The text with the jobs renamed, or `text` itself when nothing
 * changes or the text is not valid YAML.
 */
export function renameLegacyJobs(text: string): string {
  const document = parseDocument(text);
  if (document.errors.length > 0 || !isMap(document.contents)) return text;

  let isChanged = false;
  for (const hook of document.contents.items) {
    const jobs = isMap(hook.value) ? hook.value.get('jobs', true) : undefined;
    if (!isSeq(jobs)) continue;

    const names = new Set(
      jobs.items.map((job) => (isMap(job) ? job.get('name') : undefined)),
    );
    for (const job of jobs.items) {
      if (!isMap(job)) continue;
      const name = job.get('name');
      const newName =
        typeof name === 'string' && Object.hasOwn(LEGACY_JOB_NAMES, name)
          ? LEGACY_JOB_NAMES[name]
          : undefined;
      if (newName === undefined || names.has(newName)) continue;

      // Keep the node, so its quoting style and comments stay as they are.
      const node = job.get('name', true);
      if (node && typeof node === 'object' && 'value' in node) {
        node.value = newName;
      } else {
        job.set('name', newName);
      }
      names.add(newName);
      isChanged = true;
    }
  }

  return isChanged ? document.toString() : text;
}

/**
 * Merges the generated jobs into an existing Lefthook configuration, after
 * renaming the jobs of earlier versions.
 * @param existing - The `lefthook.yml` of the project.
 * @param incoming - The configuration that `init` generated.
 * @param options - `force` replaces the values that differ.
 * @returns The existing configuration with the generated jobs.
 */
export const mergeLefthook: Merge = (existing, incoming, options) =>
  mergeYaml(renameLegacyJobs(existing), incoming, options);
