/**
 * @file Builds a `lefthook.yml` for the tools of a project.
 */

import type { WorkspacePackageManager } from '@famiglio/shared-spells/discover-workspace-scopes';

import { type Command, getExecCommand, LOCK_FILES } from './package-manager.js';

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
# Skip one job: LEFTHOOK_EXCLUDE=cspell git commit ...

assert_lefthook_installed: true`,
  ];

  const preCommit: string[] = [];
  if (tools.has('eslint')) {
    preCommit.push(`    - name: 'eslint'
      run: ${quote(run('eslint', '--no-warn-ignored', '--fix', '{staged_files}'))}
      stage_fixed: true`);
  }
  if (tools.has('prettier')) {
    preCommit.push(`    - name: 'prettier'
      run: ${quote(run('prettier', '--ignore-unknown', '--write', '{staged_files}'))}
      stage_fixed: true`);
  }
  if (tools.has('cspell')) {
    preCommit.push(`    - name: 'cspell'
      run: ${quote(run('cspell', '--no-progress', '--no-summary', '--no-must-find-files', '{staged_files}'))}
      fail_text: 'Fix the misspelling or add the word to the CSpell dictionary.'`);
  }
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
    - name: 'commitlint'
      run: ${quote(run('commitlint', '--edit', '{1}', '--verbose'))}
      fail_text: 'Use Conventional Commits, for example "feat: add a page".'`);
  }

  // No pre-push hook: the full lint and the tests belong in CI.

  const lockFile = LOCK_FILES[manager];
  const install = `${manager} install`;
  sections.push(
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
