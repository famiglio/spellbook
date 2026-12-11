#!/usr/bin/env node

/**
 * @file Helper script to set up `@famiglio/git-config` globally or per-project.
 * Run with: node path/to/spellbook-git-config/scripts/add-git-config.mjs [--mode global|project] [--force] [--copy]
 */
import { execFileSync } from 'node:child_process';
import {
  copyFileSync,
  existsSync,
  lstatSync,
  readFileSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { homedir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SKILL_ROOT = path.resolve(__dirname, '..');
const PKG_ROOT = path.resolve(SKILL_ROOT, '..', '..', 'packages', 'git-config');

// Files to link/copy
const FILES = ['.gitconfig', '.gitattributes', '.gitignore'];

/**
 * Platform-specific config file for each Node.js `process.platform` value.
 * Selected at setup time so the helper applies in every repository,
 * regardless of where it is checked out.
 */
const PLATFORM_FILES = {
  darwin: '.gitconfig-macos',
  linux: '.gitconfig-linux',
  win32: '.gitconfig-windows',
};

/**
 * Runs a command and returns trimmed stdout.
 * @param {string} command - Command to run
 * @param {string[]} args - Arguments for the command
 * @param {string} cwd - Working directory
 * @returns {string} Trimmed stdout
 */
function run(command, args, cwd) {
  return execFileSync(command, args, {
    cwd,
    encoding: 'utf8',
    stdio: 'pipe',
  }).trim();
}

/**
 * Finds the \@famiglio/git-config package root.
 * @returns {string | null} Package root path or null if not found
 */
function findPackageRoot() {
  if (existsSync(PKG_ROOT)) {
    return PKG_ROOT;
  }
  try {
    const root = run('pnpm', ['root', '--global'], process.cwd());
    const candidate = path.join(root, '@famiglio', 'git-config');
    if (existsSync(candidate)) return candidate;
  } catch {
    // ignore
  }
  return null;
}

/**
 * Sets up global Git configuration.
 * @param {string} pkgRoot - Package root path
 * @param {boolean} isForce - Whether to overwrite existing files
 */
function setupGlobal(pkgRoot, isForce) {
  const home = homedir();
  const localPath = path.join(home, '.gitconfig.local');

  console.log('Setting up global Git configuration...');
  console.log(`Package root: ${pkgRoot}`);

  // Get existing include.path values to preserve unrelated ones
  let existingPaths = [];
  try {
    const output = run(
      'git',
      ['config', '--global', '--get-all', 'include.path'],
      process.cwd(),
    );
    // Handle CRLF line endings
    existingPaths = output.split(/\r?\n/).filter((p) => p.trim() !== '');
  } catch {
    // No existing include.path values
  }

  // Paths we manage
  const platformFile = PLATFORM_FILES[process.platform];
  const managedPaths = [];
  if (platformFile) {
    managedPaths.push(`${pkgRoot}/${platformFile}`);
  }
  managedPaths.push(`${pkgRoot}/.gitconfig`);

  // Filter out our managed paths from existing
  const unrelatedPaths = existingPaths.filter(
    (p) => !managedPaths.includes(p.trim()),
  );

  // Clear all include.path values first
  try {
    run(
      'git',
      ['config', '--global', '--unset-all', 'include.path'],
      process.cwd(),
    );
  } catch {
    // Ignore if no include.path exists
  }

  // Restore unrelated paths first
  for (const unrelatedPath of unrelatedPaths) {
    run(
      'git',
      ['config', '--global', '--add', 'include.path', unrelatedPath.trim()],
      process.cwd(),
    );
  }
  if (unrelatedPaths.length > 0) {
    console.log(
      `✓ Preserved ${unrelatedPaths.length} unrelated include.path entries`,
    );
  }

  // Platform file first: `--replace-all` collapses any existing include.path
  // values to the platform file (idempotent on re-run), then `--add`
  // appends the main config after it.
  if (platformFile) {
    run(
      'git',
      [
        'config',
        '--global',
        '--replace-all',
        'include.path',
        `${pkgRoot}/${platformFile}`,
      ],
      process.cwd(),
    );
    console.log(
      `✓ Linked ${platformFile} for ${process.platform} via include.path`,
    );
    run(
      'git',
      ['config', '--global', '--add', 'include.path', `${pkgRoot}/.gitconfig`],
      process.cwd(),
    );
  } else {
    console.log(
      `⚠ No platform-specific config for ${process.platform} (skipped)`,
    );
    run(
      'git',
      [
        'config',
        '--global',
        '--replace-all',
        'include.path',
        `${pkgRoot}/.gitconfig`,
      ],
      process.cwd(),
    );
  }
  console.log('✓ Linked .gitconfig via include.path');

  run(
    'git',
    ['config', '--global', 'core.attributesFile', `${pkgRoot}/.gitattributes`],
    process.cwd(),
  );
  console.log('✓ Linked .gitattributes');

  run(
    'git',
    ['config', '--global', 'core.excludesFile', `${pkgRoot}/.gitignore`],
    process.cwd(),
  );
  console.log('✓ Linked .gitignore');

  const localExists = existsSync(localPath);
  if (!localExists || isForce) {
    writeFileSync(
      localPath,
      '# Local Git overrides\n# This file is loaded last and overrides everything\n\n[user]\n  name = \n  email = \n\n# [commit]\n#   gpgsign = true\n#   gpgformat = ssh\n',
    );
    console.log(
      '✓ Created ~/.gitconfig.local (add your user.name, user.email, signing keys)',
    );
  } else {
    console.log('✓ ~/.gitconfig.local already exists (skipped)');
  }

  console.log('\nGlobal setup complete!');
  console.log('Run `git config --list --show-origin` to verify.');
}

/**
 * Sets up project-local Git configuration.
 * @param {string} pkgRoot - Package root path
 * @param {boolean} isForce - Whether to overwrite existing files
 * @param {boolean} isCopy - Whether to copy instead of symlink
 */
function setupProject(pkgRoot, isForce, isCopy) {
  const projectRoot = process.cwd();

  if (!existsSync(path.join(projectRoot, '.git'))) {
    console.error('Error: Not a Git repository. Run from the project root.');
    process.exit(1);
  }

  console.log('Setting up project-local Git configuration...');
  console.log(`Package root: ${pkgRoot}`);
  console.log(`Project root: ${projectRoot}`);

  for (const file of FILES) {
    const src = path.join(pkgRoot, file);
    const dest = path.join(projectRoot, file);

    const destExists =
      existsSync(dest) ||
      lstatSync(dest, { throwIfNoEntry: false })?.isSymbolicLink();
    if (destExists && !isForce) {
      console.log(`⚠ ${file} already exists. Use --force to overwrite.`);
      continue;
    }

    if (isCopy) {
      copyFileSync(src, dest);
      console.log(`✓ Copied ${file}`);
    } else {
      try {
        const relSrc = path.join(
          'node_modules',
          '@famiglio',
          'git-config',
          file,
        );
        symlinkSync(relSrc, dest);
        console.log(`✓ Symlinked ${file} -> ${relSrc}`);
      } catch (error) {
        copyFileSync(src, dest);
        console.log(`✓ Copied ${file} (symlink failed: ${error.message})`);
      }
    }
  }

  const gitConfigPath = path.join(projectRoot, '.git', 'config');
  let gitConfig = '';
  if (existsSync(gitConfigPath)) {
    gitConfig = readFileSync(gitConfigPath, 'utf8');
  }

  const includeBlock = `[include]\npath=.gitconfig\n\n[core]\nattributesFile=.gitattributes\nexcludesFile=.gitignore\n`;
  const hasIncludeBlock =
    gitConfig.includes('[include]') && gitConfig.includes('path=.gitconfig');

  if (hasIncludeBlock) {
    console.log('✓ .git/config already has include block (skipped)');
  } else {
    const newConfig = gitConfig.includes('[core]')
      ? gitConfig.replace(/(\[core\]\n)/, (_, p1) => `${includeBlock}${p1}`)
      : `${gitConfig}\n${includeBlock}`;
    writeFileSync(gitConfigPath, newConfig);
    console.log('✓ Updated .git/config with include and core settings');
  }

  console.log('\nProject setup complete!');
  console.log(
    'Review changes with `git diff .gitconfig .gitattributes .gitignore .git/config`',
  );
  console.log('Commit the files to share with your team.');
}

/**
 * Entry point: parses CLI arguments and runs the appropriate setup.
 */
function main() {
  const args = process.argv.slice(2);

  if (
    !['global', 'project'].includes(
      args.includes('--mode') ? args[args.indexOf('--mode') + 1] : 'global',
    )
  ) {
    console.error('Error: --mode must be "global" or "project"');
    process.exit(1);
  }

  const mode = args.includes('--mode')
    ? args[args.indexOf('--mode') + 1]
    : 'global';
  const isForce = args.includes('--force');
  const isCopy = args.includes('--copy');

  const pkgRoot = findPackageRoot();
  if (!pkgRoot) {
    console.error('Error: Could not find @famiglio/git-config package.');
    console.error(
      'Install it first: pnpm add -g @famiglio/git-config (global) or pnpm add -D @famiglio/git-config (project)',
    );
    process.exit(1);
  }

  if (mode === 'global') {
    setupGlobal(pkgRoot, isForce);
  } else {
    setupProject(pkgRoot, isForce, isCopy);
  }
}

main();
