/**
 * @file Tests the `.gitconfig*` files with the real Git.
 */

import { writeFileSync } from 'node:fs';
import path from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { createSandbox, type Sandbox } from './git.js';

describe('.gitconfig', () => {
  let sandbox: Sandbox;

  beforeEach(() => {
    sandbox = createSandbox('.gitconfig');
  });

  afterEach(() => {
    sandbox.remove();
  });

  /**
   * Writes the personal settings that `.gitconfig` includes.
   */
  function setIdentity(): void {
    writeFileSync(
      path.join(sandbox.home, '.gitconfig.local'),
      '[user]\nname=Ada\nemail=ada@example.com\n[commit]\ngpgSign=false\n',
    );
  }

  /**
   * Commits one file.
   *
   * @param message - The text of the commit, and of the file.
   */
  function commit(message: string): void {
    sandbox.write('file.txt', `${message}\n`);
    sandbox.git('add', 'file.txt');
    expect(sandbox.git('cm', message)).toMatchObject({ status: 0 });
  }

  it.each([
    ['init.defaultBranch', 'main'],
    ['core.autocrlf', 'input'],
    ['core.safecrlf', 'warn'],
    ['core.quotepath', 'false'],
    ['pull.rebase', 'true'],
    ['fetch.prune', 'true'],
    ['push.autoSetupRemote', 'true'],
    ['push.default', 'simple'],
    ['rebase.autoSquash', 'true'],
    ['rebase.autoStash', 'true'],
    ['merge.conflictstyle', 'zdiff3'],
    ['diff.algorithm', 'histogram'],
    ['diff.colorMoved', 'default'],
    ['rerere.enabled', 'true'],
    ['status.showUntrackedFiles', 'all'],
  ])('sets %s to %s', (name, value) => {
    expect(sandbox.git('config', '--global', '--includes', name).stdout).toBe(
      `${value}\n`,
    );
  });

  it('does not delete local tags on fetch', () => {
    expect(
      sandbox.git('config', '--global', '--includes', 'fetch.pruneTags').status,
    ).toBe(1);
  });

  it('starts a new repository on main', () => {
    expect(sandbox.git('symbolic-ref', '--short', 'HEAD').stdout).toBe(
      'main\n',
    );
  });

  it('refuses to commit without an explicit identity', () => {
    sandbox.write('file.txt', 'text\n');
    sandbox.git('add', 'file.txt');

    const { status, stderr } = sandbox.git('cm', 'test: add a file');

    expect(status).not.toBe(0);
    expect(stderr).toContain('auto-detection is disabled');
  });

  it('reads the identity from ~/.gitconfig.local', () => {
    setIdentity();
    commit('test: add a file');

    expect(sandbox.git('log', '-1', '--format=%an <%ae>').stdout).toBe(
      'Ada <ada@example.com>\n',
    );
  });

  it('lists each file of a new folder, with the branch, in git st', () => {
    sandbox.write('folder/a.txt', '');
    sandbox.write('folder/b.txt', '');

    expect(sandbox.git('st').stdout).toBe(
      '## No commits yet on main\n?? folder/a.txt\n?? folder/b.txt\n',
    );
  });

  it('adds staged changes to the last commit with git amend, and keeps its message', () => {
    setIdentity();
    commit('test: add a file');
    sandbox.write('other.txt', '');
    sandbox.git('add', 'other.txt');

    expect(sandbox.git('amend').status).toBe(0);
    expect(sandbox.git('log', '--format=%s').stdout).toBe('test: add a file\n');
    expect(sandbox.git('last').stdout).toContain('other.txt');
  });

  it('unstages a file with git unstage, and keeps it', () => {
    setIdentity();
    commit('test: add a file');
    sandbox.write('other.txt', '');
    sandbox.git('add', 'other.txt');

    expect(sandbox.git('unstage', 'other.txt').status).toBe(0);
    expect(sandbox.git('status', '--short').stdout).toBe('?? other.txt\n');
  });

  it('switches branches with git sw and git co, and lists them with git br', () => {
    setIdentity();
    commit('test: add a file');

    expect(sandbox.git('sw', '-c', 'feature').status).toBe(0);
    expect(sandbox.git('co', 'main').status).toBe(0);
    const branches = sandbox.git('br').stdout;
    expect(branches).toMatch(/^\* main /m);
    expect(branches).toMatch(/^ {2}feature /m);
  });

  it('shows the message of every commit in git lg', () => {
    setIdentity();
    commit('test: add a file');
    commit('test: change a file');

    const { status, stdout } = sandbox.git('lg');

    expect(status).toBe(0);
    expect(stdout).toContain('test: add a file');
    expect(stdout).toContain('test: change a file');
  });
});

describe('the platform files', () => {
  it.each([
    ['.gitconfig-linux', 'nano', 'cache --timeout=3600'],
    ['.gitconfig-macos', 'code --wait', 'osxkeychain'],
    ['.gitconfig-windows', 'code --wait', 'manager'],
  ])(
    '%s sets the editor and the credential helper next to .gitconfig',
    (file, editor, helper) => {
      const sandbox = createSandbox(file, '.gitconfig');
      try {
        const read = (name: string): string =>
          sandbox.git('config', '--global', '--includes', name).stdout.trim();

        expect(read('core.editor')).toBe(editor);
        expect(read('credential.helper')).toBe(helper);
        expect(read('core.autocrlf')).toBe('input');
      } finally {
        sandbox.remove();
      }
    },
  );
});
