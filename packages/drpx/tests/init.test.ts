/**
 * @file tests/init.test.ts
 * Unit tests for the `drpx init` command and the CLI version lookup.
 */

import {
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import process from 'node:process';

import { describe, expect, it } from 'vitest';

import { loadConfigFile, parseArgs } from '../src/config.js';
import { buildInitConfig, runInit, serializeConfig } from '../src/init.js';
import { getDrpxVersion } from '../src/utils/version.js';

describe('drpx init command', () => {
  it('resolves the CLI version from package.json', () => {
    const pkgPath = path.join(process.cwd(), 'package.json');
    const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'));
    expect(getDrpxVersion()).toBe(pkg.version);
  });

  it('builds and serializes the default init configuration without a version prop', () => {
    const config = buildInitConfig();
    expect(config).not.toHaveProperty('version');
    expect(config.conventionalCommits).toBe(true);
    expect(config.engine).toBe('auto');
    expect(config.skipBuild).toBe(false);
    expect(config.skipGit).toBe(false);
    expect(config.skipPublish).toBe(false);
    expect(config.allowDirty).toBe(false);

    const serialized = serializeConfig(config);
    expect(serialized.endsWith('\n')).toBeTruthy();
    expect(JSON.parse(serialized)).toStrictEqual(config);
  });

  it('generates .config/drpx.json with the default workflow options', () => {
    const tmpDir = mkdtempSync(path.join(os.tmpdir(), 'drpx-init-'));
    try {
      const relativePath = runInit({}, tmpDir);
      expect(relativePath).toBe('.config/drpx.json');

      const written = JSON.parse(
        readFileSync(path.join(tmpDir, relativePath), 'utf8'),
      );
      expect(written).not.toHaveProperty('version');
      expect(written.engine).toBe('auto');
      expect(written.conventionalCommits).toBe(true);
    } finally {
      rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('does not overwrite an existing config file unless force is set', () => {
    const tmpDir = mkdtempSync(path.join(os.tmpdir(), 'drpx-init-force-'));
    try {
      const configPath = path.join(tmpDir, '.config/drpx.json');
      runInit({}, tmpDir);
      writeFileSync(configPath, '{"engine":"internal"}', 'utf8');

      runInit({}, tmpDir);
      expect(readFileSync(configPath, 'utf8')).toBe('{"engine":"internal"}');

      runInit({ force: true }, tmpDir);
      const rewritten = JSON.parse(readFileSync(configPath, 'utf8'));
      expect(rewritten.engine).toBe('auto');
    } finally {
      rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('honors a custom --config path for the generated file', () => {
    const tmpDir = mkdtempSync(path.join(os.tmpdir(), 'drpx-init-custom-'));
    try {
      const options = parseArgs(
        ['init', '--config', 'custom/my.config.json'],
        tmpDir,
      );
      expect(options.init).toBe(true);

      const relativePath = runInit(options, tmpDir);
      expect(relativePath).toBe('custom/my.config.json');
      expect(existsSync(path.join(tmpDir, relativePath))).toBeTruthy();
    } finally {
      rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('parses the init command and --force flag without picking up discovered config', () => {
    const tmpDir = mkdtempSync(path.join(os.tmpdir(), 'drpx-init-parse-'));
    try {
      const options = parseArgs(['init', '--force'], tmpDir);
      expect(options.init).toBe(true);
      expect(options.force).toBe(true);
      expect(options.configPath).toBe(undefined);
    } finally {
      rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('loads the YAML config of a project', () => {
    const { config } = loadConfigFile(
      path.resolve(import.meta.dirname, 'fixtures/repo'),
      '.config/drpx.yml',
    );
    expect(config).not.toHaveProperty('version');
    expect(config.engine).toBe('auto');
  });
});
