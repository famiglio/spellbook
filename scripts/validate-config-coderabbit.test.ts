/**
 * @file Tests the validate-config-coderabbit script, with injected runners
 * and a fake coderabbit command in a temporary folder.
 */

import { spawnSync, type SpawnSyncReturns } from 'node:child_process';
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { commandCall } from './lib/command-call.ts';
import {
  CODERABBIT_FILE,
  normalizeValidatorArgs,
  resolveConfigArgs,
  run,
} from './validate-config-coderabbit.ts';

const script = path.join(import.meta.dirname, 'validate-config-coderabbit.ts');
const configContent = 'version: 3\nlanguage: en-US\n';

/**
 * Writes a fake `coderabbit` executable in a folder.
 *
 * @param binDir - The folder for the fake command.
 * @param exitCode - The exit code the fake command returns.
 * @param argsFile - Optional file where the fake command records its arguments.
 */
function writeFakeCoderabbit(
  binDir: string,
  exitCode: number,
  argsFile?: string,
): void {
  const recordPosix =
    argsFile === undefined ? '' : `printf '%s\\n' "$*" > "${argsFile}"\n`;
  writeFileSync(
    path.join(binDir, 'coderabbit'),
    `#!/bin/sh\n${recordPosix}exit ${exitCode}\n`,
    { mode: 0o755 },
  );
  const recordWin = argsFile === undefined ? '' : `echo %* > "${argsFile}"\r\n`;
  writeFileSync(
    path.join(binDir, 'coderabbit.cmd'),
    `@echo off\r\n${recordWin}exit /b ${exitCode}\r\n`,
  );
}

/**
 * Runs the script from the command line in a folder.
 *
 * @param root - The working folder.
 * @param args - The command-line arguments.
 * @param envPath - The `PATH` environment variable.
 * @returns The spawn result.
 */
function runCli(
  root: string,
  args: readonly string[],
  envPath: string,
): SpawnSyncReturns<string> {
  return spawnSync(process.execPath, [script, ...args], {
    cwd: root,
    encoding: 'utf8',
    env: { ...process.env, PATH: envPath },
  });
}

describe('validate-config-coderabbit', () => {
  let tempDir: string;
  let root: string;
  let binDir: string;

  beforeEach(() => {
    tempDir = mkdtempSync(path.join(tmpdir(), 'validate-config-coderabbit-'));
    root = path.join(tempDir, 'project');
    binDir = path.join(tempDir, 'bin');
    mkdirSync(root);
    mkdirSync(binDir);
  });

  afterEach(() => {
    rmSync(tempDir, { recursive: true });
  });

  describe('resolveConfigArgs', () => {
    it('uses the default config validate arguments for .coderabbit.yaml', () => {
      writeFileSync(path.join(root, CODERABBIT_FILE), configContent);

      expect(resolveConfigArgs([], root)).toEqual(['config', 'validate']);
    });

    it('passes a custom configuration file path', () => {
      writeFileSync(path.join(root, '.coderabbit.yml'), configContent);

      expect(resolveConfigArgs(['.coderabbit.yml'], root)).toEqual([
        'config',
        'validate',
        '.coderabbit.yml',
      ]);
    });

    it('refuses when .coderabbit.yaml is missing', () => {
      expect(() => resolveConfigArgs([], root)).toThrow(
        '".coderabbit.yaml" is not a file that exists.',
      );
    });

    it('refuses when a custom configuration file is missing', () => {
      expect(() => resolveConfigArgs(['missing.yaml'], root)).toThrow(
        '"missing.yaml" is not a file that exists.',
      );
    });

    it('refuses a directory path', () => {
      mkdirSync(path.join(root, 'config-dir'));

      expect(() => resolveConfigArgs(['config-dir'], root)).toThrow(
        '"config-dir" is not a file that exists.',
      );
    });

    it('passes a nested custom configuration file path', () => {
      mkdirSync(path.join(root, 'config'));
      writeFileSync(path.join(root, 'config/coderabbit.yml'), configContent);

      expect(resolveConfigArgs(['config/coderabbit.yml'], root)).toEqual([
        'config',
        'validate',
        'config/coderabbit.yml',
      ]);
    });

    it('normalizes Windows backslashes for nested configuration paths', () => {
      const normalized = normalizeValidatorArgs(
        ['config', 'validate', String.raw`config\coderabbit.yml`],
        'win32',
      );

      expect(normalized).toEqual([
        'config',
        'validate',
        'config/coderabbit.yml',
      ]);
      expect(commandCall('coderabbit', normalized, 'win32')).toEqual({
        args: [],
        file: 'coderabbit config validate config/coderabbit.yml',
        shell: true,
      });
    });

    it('refuses more than one configuration file', () => {
      expect(() => resolveConfigArgs(['a.yaml', 'b.yaml'], root)).toThrow(
        'Pass at most one configuration file to validate.',
      );
    });
  });

  describe('run', () => {
    it('passes default arguments, returns 0, and leaves .coderabbit.yaml unchanged', () => {
      const configPath = path.join(root, CODERABBIT_FILE);
      writeFileSync(configPath, configContent);
      const runValidator = vi.fn().mockReturnValue(0);

      expect(run({ args: [], root, runValidator })).toBe(0);
      expect(runValidator).toHaveBeenCalledWith(['config', 'validate'], root);
      expect(readFileSync(configPath, 'utf8')).toBe(configContent);
    });

    it('passes a custom file path to the validator', () => {
      writeFileSync(path.join(root, 'custom.yaml'), configContent);
      const runValidator = vi.fn().mockReturnValue(0);

      expect(run({ args: ['custom.yaml'], root, runValidator })).toBe(0);
      expect(runValidator).toHaveBeenCalledWith(
        ['config', 'validate', 'custom.yaml'],
        root,
      );
    });

    it('forwards a non-zero exit code and changes nothing', () => {
      const configPath = path.join(root, CODERABBIT_FILE);
      writeFileSync(configPath, configContent);
      const runValidator = vi.fn().mockReturnValue(1);

      expect(run({ args: [], root, runValidator })).toBe(1);
      expect(readFileSync(configPath, 'utf8')).toBe(configContent);
    });

    it('refuses an unknown flag such as --fix', () => {
      writeFileSync(path.join(root, CODERABBIT_FILE), configContent);
      const runValidator = vi.fn().mockReturnValue(0);

      expect(() => run({ args: ['--fix'], root, runValidator })).toThrow(
        '--fix',
      );
      expect(runValidator).not.toHaveBeenCalled();
    });
  });

  describe('command line', () => {
    it('asks to install coderabbit when it is missing from PATH', () => {
      writeFileSync(path.join(root, CODERABBIT_FILE), configContent);
      const { status, stderr } = runCli(root, [], root);

      expect(status).toBe(1);
      expect(stderr).toMatch(/^The command "coderabbit" is not installed/u);
      expect(stderr).toContain('https://docs.coderabbit.ai/cli');
    });

    it('exits with 0 when coderabbit passes and leaves .coderabbit.yaml unchanged', () => {
      const configPath = path.join(root, CODERABBIT_FILE);
      const argsFile = path.join(tempDir, 'args.txt');
      writeFileSync(configPath, configContent);
      writeFakeCoderabbit(binDir, 0, argsFile);

      const { status } = runCli(
        root,
        [],
        `${binDir}${path.delimiter}${process.env['PATH'] ?? ''}`,
      );

      expect(status).toBe(0);
      expect(readFileSync(argsFile, 'utf8').trim()).toBe('config validate');
      expect(readFileSync(configPath, 'utf8')).toBe(configContent);
    });

    it('exits with 1 when coderabbit fails and leaves .coderabbit.yaml unchanged', () => {
      const configPath = path.join(root, CODERABBIT_FILE);
      writeFileSync(configPath, configContent);
      writeFakeCoderabbit(binDir, 1);

      const { status } = runCli(
        root,
        [],
        `${binDir}${path.delimiter}${process.env['PATH'] ?? ''}`,
      );

      expect(status).toBe(1);
      expect(readFileSync(configPath, 'utf8')).toBe(configContent);
    });

    it('prints only the single-line error message when .coderabbit.yaml is missing', () => {
      writeFakeCoderabbit(binDir, 0);

      const { status, stderr } = runCli(
        root,
        [],
        `${binDir}${path.delimiter}${process.env['PATH'] ?? ''}`,
      );

      expect(status).toBe(1);
      expect(stderr).toBe('".coderabbit.yaml" is not a file that exists.\n');
    });
  });
});
