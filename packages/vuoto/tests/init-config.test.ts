import fsp from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { initConfig } from '../src/actions/init-config.js';
import { loadVuotoConfig } from '../src/helpers/load-config.js';

describe('initConfig', () => {
  let cwd: string;

  beforeEach(async () => {
    cwd = await fsp.mkdtemp(path.join(os.tmpdir(), 'vuoto-init-'));
  });

  afterEach(async () => {
    await fsp.rm(cwd, { force: true, recursive: true });
  });

  it('creates .config/vuoto.yml when no config exists', async () => {
    const result = await initConfig(cwd, { silent: true });

    expect(result).toEqual({
      created: true,
      path: path.join(cwd, '.config', 'vuoto.yml'),
    });
    await expect(loadVuotoConfig(cwd)).resolves.toEqual({
      filepath: result.path,
      ignore: [],
    });
  });

  it('points the new config to the schema of the installed package', async () => {
    const result = await initConfig(cwd, { silent: true });

    const configContent = await fsp.readFile(result.path, 'utf8');
    expect(configContent.split('\n', 1)[0]).toBe(
      '# yaml-language-server: $schema=../node_modules/@famiglio/vuoto/schemas/vuoto.schema.json',
    );
  });

  it('does not overwrite an existing .config/vuoto.yml when force is false', async () => {
    const configPath = path.join(cwd, '.config', 'vuoto.yml');
    await fsp.mkdir(path.dirname(configPath));
    await fsp.writeFile(configPath, 'ignore:\n  - existing/**\n', 'utf8');

    const result = await initConfig(cwd, { silent: true });

    expect(result).toEqual({ created: false, path: configPath });
    await expect(fsp.readFile(configPath, 'utf8')).resolves.toBe(
      'ignore:\n  - existing/**\n',
    );
  });

  it('does not overwrite an existing supported config when force is false', async () => {
    const existingPath = path.join(cwd, '.config');
    await fsp.mkdir(existingPath);
    await fsp.writeFile(
      path.join(existingPath, 'vuoto.toml'),
      'ignore = ["existing/**"]\n',
      'utf8',
    );

    const result = await initConfig(cwd, { force: false, silent: true });

    expect(result).toEqual({
      created: false,
      path: path.join(existingPath, 'vuoto.toml'),
    });
    await expect(
      fsp.access(path.join(existingPath, 'vuoto.yml')),
    ).rejects.toThrow();
  });

  it('overwrites .config/vuoto.yml when force is true', async () => {
    const configPath = path.join(cwd, '.config', 'vuoto.yml');
    await fsp.mkdir(path.dirname(configPath));
    await fsp.writeFile(configPath, 'ignore:\n  - existing/**\n', 'utf8');

    const result = await initConfig(cwd, { force: true, silent: true });

    expect(result).toEqual({ created: true, path: configPath });
    await expect(loadVuotoConfig(cwd)).resolves.toEqual({
      filepath: configPath,
      ignore: [],
    });
  });

  it('does not create .config/vuoto.yml when package.json has a vuoto key', async () => {
    await fsp.writeFile(
      path.join(cwd, 'package.json'),
      '{"name":"demo","vuoto":{"ignore":["dist/**"]}}',
      'utf8',
    );

    const result = await initConfig(cwd, { silent: true });

    expect(result).toEqual({
      created: false,
      path: path.join(cwd, 'package.json'),
    });
  });
});
