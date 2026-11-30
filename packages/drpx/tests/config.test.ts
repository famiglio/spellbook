/**
 * @file tests/config.test.ts
 * Unit tests for cosmiconfig discovery, multi-format parsers, and CLI precedence.
 */

import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

import { loadConfigFile, parseArgs } from '../src/config.js';
import {
  parseJsoncConfig,
  parseTomlConfig,
  parseYamlConfig,
} from '../src/utils/config-parser.js';

const fixtureRepo = path.resolve(import.meta.dirname, 'fixtures/repo');

describe('cosmiconfig loader, multi-format parsers, and precedence', () => {
  it('loads the .config/drpx.yml configuration of a project', () => {
    const { config, configPath } = loadConfigFile(fixtureRepo);
    expect(configPath).toBe('.config/drpx.yml');
    expect(config.conventionalCommits).toBe(true);
    expect(config.engine).toBe('auto');
  });

  it.each([
    ['.config/drpx.json', '{"engine":"internal"}'],
    ['.config/drpx.jsonc', '{"engine":"internal",}'],
    ['.config/drpx.yml', 'engine: internal'],
    ['.config/drpx.toml', "engine = 'internal'"],
    ['drpx.config.json', '{"engine":"internal"}'],
    ['drpx.config.jsonc', '{"engine":"internal",}'],
    ['drpx.config.yml', 'engine: internal'],
    ['drpx.config.toml', "engine = 'internal'"],
  ] as const)('discovers %s', (configFile, content) => {
    const tmpDir = mkdtempSync(path.join(os.tmpdir(), 'drpx-discovery-'));
    try {
      const fullPath = path.join(tmpDir, configFile);
      mkdirSync(path.dirname(fullPath), { recursive: true });
      writeFileSync(fullPath, content, 'utf8');

      const { config, configPath } = loadConfigFile(tmpDir);
      expect(config.engine).toBe('internal');
      expect(configPath).toBe(configFile);
    } finally {
      rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('prefers .config files over workspace-root drpx.config files', () => {
    const tmpDir = mkdtempSync(path.join(os.tmpdir(), 'drpx-precedence-'));
    try {
      const configDir = path.join(tmpDir, '.config');
      mkdirSync(configDir, { recursive: true });
      writeFileSync(path.join(configDir, 'drpx.json'), '{"engine":"internal"}');
      writeFileSync(
        path.join(tmpDir, 'drpx.config.json'),
        '{"engine":"changeset"}',
      );

      const { config, configPath } = loadConfigFile(tmpDir);
      expect(config.engine).toBe('internal');
      expect(configPath).toBe('.config/drpx.json');
    } finally {
      rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('keeps an empty .config file ahead of a populated root config file', () => {
    const tmpDir = mkdtempSync(path.join(os.tmpdir(), 'drpx-empty-config-'));
    try {
      const configDir = path.join(tmpDir, '.config');
      mkdirSync(configDir, { recursive: true });
      writeFileSync(path.join(configDir, 'drpx.yml'), '', 'utf8');
      writeFileSync(
        path.join(tmpDir, 'drpx.config.json'),
        '{"engine":"changeset"}',
        'utf8',
      );

      const { config, configPath } = loadConfigFile(tmpDir);
      expect(config).toStrictEqual({});
      expect(configPath).toBe('.config/drpx.yml');
    } finally {
      rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('does not search parent directories outside the workspace root', () => {
    const tmpDir = mkdtempSync(path.join(os.tmpdir(), 'drpx-workspace-'));
    try {
      const workspaceDir = path.join(tmpDir, 'workspace');
      mkdirSync(workspaceDir);
      writeFileSync(
        path.join(tmpDir, 'drpx.config.json'),
        '{"engine":"internal"}',
      );

      const { config, configPath } = loadConfigFile(workspaceDir);
      expect(config).toStrictEqual({});
      expect(configPath).toBeUndefined();
    } finally {
      rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('reports an explicitly requested config file that does not exist', () => {
    const tmpDir = mkdtempSync(path.join(os.tmpdir(), 'drpx-explicit-config-'));
    try {
      expect(() => loadConfigFile(tmpDir, 'missing/drpx.json')).toThrow();
    } finally {
      rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('merges .config/drpx.json and lets CLI flags take precedence', () => {
    const tmpDir = mkdtempSync(path.join(os.tmpdir(), 'drpx-config-'));
    try {
      const configDir = path.join(tmpDir, '.config');
      mkdirSync(configDir, { recursive: true });
      writeFileSync(
        path.join(configDir, 'drpx.json'),
        JSON.stringify({
          conventionalCommits: false,
          engine: 'internal',
          skipBuild: true,
        }),
        'utf8',
      );

      const fromConfigOnly = parseArgs([], tmpDir);
      expect(fromConfigOnly.configPath).toBe('.config/drpx.json');
      expect(fromConfigOnly.conventionalCommits).toBe(false);
      expect(fromConfigOnly.engine).toBe('internal');
      expect(fromConfigOnly.skipBuild).toBe(true);
      expect(fromConfigOnly.tag).toBe('latest');

      const withCliOverrides = parseArgs(
        [
          '--tag',
          'next',
          '--engine',
          'changeset',
          '--conventional-commits',
          '--stage',
        ],
        tmpDir,
      );
      expect(withCliOverrides.tag).toBe('next');
      expect(withCliOverrides.engine).toBe('changeset');
      expect(withCliOverrides.conventionalCommits).toBe(true);
      expect(withCliOverrides.stage).toBe(true);
      expect(withCliOverrides.skipBuild).toBe(true);

      const withNoStageOverride = parseArgs(['--no-stage'], tmpDir);
      expect(withNoStageOverride.stage).toBe(false);
    } finally {
      rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('enables optional JSR publishing through config and CLI flags', () => {
    const tmpDir = mkdtempSync(path.join(os.tmpdir(), 'drpx-jsr-config-'));
    try {
      writeFileSync(
        path.join(tmpDir, 'drpx.config.json'),
        '{"publishToJsr":true}',
        'utf8',
      );

      expect(parseArgs([], tmpDir).publishToJsr).toBe(true);
      expect(parseArgs(['--no-jsr'], tmpDir).publishToJsr).toBe(false);
      expect(parseArgs(['--jsr'], tmpDir).publishToJsr).toBe(true);
    } finally {
      rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('parses and loads JSONC configuration files with comments and trailing commas', () => {
    const jsoncContent = `{
      // Enable conventional commits
      "conventionalCommits": true,
      /* Custom engine */
      "engine": "internal",
      "skipBuild": true,
    }`;

    const parsed = parseJsoncConfig(jsoncContent);
    expect(parsed.conventionalCommits).toBe(true);
    expect(parsed.engine).toBe('internal');
    expect(parsed.skipBuild).toBe(true);

    const tmpDir = mkdtempSync(path.join(os.tmpdir(), 'drpx-jsonc-'));
    try {
      const configDir = path.join(tmpDir, '.config');
      mkdirSync(configDir, { recursive: true });
      writeFileSync(path.join(configDir, 'drpx.jsonc'), jsoncContent, 'utf8');

      const options = parseArgs([], tmpDir);
      expect(options.configPath).toBe('.config/drpx.jsonc');
      expect(options.engine).toBe('internal');
      expect(options.skipBuild).toBe(true);
    } finally {
      rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('parses YAML and discovers .config/drpx.yml configuration files', () => {
    const yamlContent = `---
# drpx YAML configuration
conventionalCommits: true
engine: internal # inline comment
skipGit: true
`;

    const parsed = parseYamlConfig(yamlContent);
    expect(parsed.conventionalCommits).toBe(true);
    expect(parsed.engine).toBe('internal');
    expect(parsed.skipGit).toBe(true);

    const tmpDir = mkdtempSync(path.join(os.tmpdir(), 'drpx-yaml-'));
    try {
      const configDir = path.join(tmpDir, '.config');
      mkdirSync(configDir, { recursive: true });
      writeFileSync(path.join(configDir, 'drpx.yml'), yamlContent, 'utf8');

      const options = parseArgs([], tmpDir);
      expect(options.configPath).toBe('.config/drpx.yml');
      expect(options.engine).toBe('internal');
      expect(options.skipGit).toBe(true);
    } finally {
      rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('parses and loads TOML (.toml) configuration files', () => {
    const tomlContent = `# drpx TOML configuration
conventionalCommits = false
engine = "changeset" # release engine
allowDirty = true
`;

    const parsed = parseTomlConfig(tomlContent);
    expect(parsed.conventionalCommits).toBe(false);
    expect(parsed.engine).toBe('changeset');
    expect(parsed.allowDirty).toBe(true);

    const tmpDir = mkdtempSync(path.join(os.tmpdir(), 'drpx-toml-'));
    try {
      const configDir = path.join(tmpDir, '.config');
      mkdirSync(configDir, { recursive: true });
      writeFileSync(path.join(configDir, 'drpx.toml'), tomlContent, 'utf8');

      const options = parseArgs([], tmpDir);
      expect(options.configPath).toBe('.config/drpx.toml');
      expect(options.conventionalCommits).toBe(false);
      expect(options.engine).toBe('changeset');
      expect(options.allowDirty).toBe(true);
    } finally {
      rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
