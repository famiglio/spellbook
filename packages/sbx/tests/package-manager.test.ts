/**
 * @file Tests for the install command of each package manager.
 */

import { afterEach, describe, expect, it } from 'vitest';

import {
  getExecCommand,
  getInstallCommand,
  getPackageManager,
  getRunCommand,
} from '../src/index.js';
import { createProject, removeProjects } from './helpers.js';

afterEach(removeProjects);

describe('getPackageManager', () => {
  it.each([
    ['pnpm-lock.yaml', 'pnpm'],
    ['yarn.lock', 'yarn'],
    ['bun.lock', 'bun'],
    ['package-lock.json', 'npm'],
  ])('detects %s as %s', (lockFile, manager) => {
    const root = createProject({ 'package.json': {}, [lockFile]: '' });

    expect(getPackageManager(root)).toBe(manager);
  });

  it('reads the packageManager field', () => {
    const root = createProject({
      'package.json': { packageManager: 'yarn@4' },
    });

    expect(getPackageManager(root)).toBe('yarn');
  });
});

describe('getInstallCommand', () => {
  const root = process.cwd();

  it.each([
    ['npm', 'npm', ['install', '-D', 'a', 'b']],
    ['yarn', 'yarn', ['add', '-D', 'a', 'b']],
    ['bun', 'bun', ['add', '-d', 'a', 'b']],
  ] as const)('installs with %s', (manager, command, args) => {
    expect(getInstallCommand(manager, ['a', 'b'], root)).toEqual({
      command,
      args,
    });
  });

  it('installs with pnpm', () => {
    const project = createProject({ 'package.json': {} });

    expect(getInstallCommand('pnpm', ['a'], project)).toEqual({
      command: 'pnpm',
      args: ['add', '-D', 'a'],
    });
  });

  it('adds -w in the root of a pnpm workspace', () => {
    const project = createProject({
      'package.json': {},
      'pnpm-workspace.yaml': '',
    });

    expect(getInstallCommand('pnpm', ['a'], project)).toEqual({
      command: 'pnpm',
      args: ['add', '-D', '-w', 'a'],
    });
  });
});

describe('getExecCommand', () => {
  it.each([
    ['pnpm', 'pnpm', ['exec', 'lefthook', 'install']],
    ['npm', 'npx', ['--no', 'lefthook', 'install']],
    ['yarn', 'yarn', ['lefthook', 'install']],
    ['bun', 'bunx', ['lefthook', 'install']],
  ] as const)('runs a binary with %s', (manager, command, args) => {
    expect(getExecCommand(manager, ['lefthook', 'install'])).toEqual({
      command,
      args,
    });
  });
});

describe('getRunCommand', () => {
  it('runs a script', () => {
    expect(getRunCommand('yarn', 'lint')).toEqual({
      command: 'yarn',
      args: ['run', 'lint'],
    });
  });
});
