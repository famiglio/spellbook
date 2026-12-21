/**
 * @file Tests that format code samples with the recommended configuration.
 */

import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import path from 'node:path';

import { afterAll, describe, expect, it } from 'vitest';

import { format, resolveConfig } from 'prettier';

import recommended from '../src/configs/recommended.js';
import { recommendedOverrides } from '../src/overrides.js';
import { plugins, recommendedPlugins } from '../src/plugins.js';
import { resolvePlugin } from '../src/resolve-plugin.js';
import { baseRules } from '../src/rules.js';

/**
 * Parsed `package.json` of `@famiglio/prettier-config`.
 */
const manifest = JSON.parse(
  readFileSync(new URL('../package.json', import.meta.url), 'utf8'),
) as {
  dependencies: Record<string, string>;
  peerDependencies: Record<string, string>;
};

/**
 * Folder for temporary projects, inside `node_modules` so that Prettier finds
 * the plugins of the package.
 */
const CACHE = path.join(process.cwd(), 'node_modules', '.cache');

mkdirSync(CACHE, { recursive: true });

/**
 * Temporary project whose `.prettierrc.json` is the recommended
 * configuration.
 */
const project = mkdtempSync(path.join(CACHE, 'prettier-config-'));

writeFileSync(
  path.join(project, '.prettierrc.json'),
  JSON.stringify(recommended),
);

afterAll(() => {
  rmSync(project, { recursive: true, force: true });
});

/**
 * Formats a file of the temporary project as the Prettier command line does:
 * the configuration, with its overrides, is resolved for the file path.
 *
 * @param source - Text to format.
 * @param file - File path, relative to the project.
 * @returns The formatted text.
 */
async function formatWith(source: string, file: string): Promise<string> {
  const filepath = path.join(project, file);
  const options = await resolveConfig(filepath);
  return format(source, { ...options, filepath });
}

describe('@famiglio/prettier-config (recommended)', () => {
  it('combines the base rules, plugins and overrides', () => {
    expect(recommended).toMatchObject(baseRules);
    expect(recommended.plugins).toEqual(
      recommendedPlugins.map((plugin) => resolvePlugin(plugin)),
    );
    expect(recommended.overrides).toEqual(recommendedOverrides);
  });

  it('depends on every recommended plugin', () => {
    for (const plugin of recommendedPlugins) {
      expect(manifest.dependencies, plugin).toHaveProperty(plugin);
    }
  });

  it('declares every listed plugin as a dependency or a peer', () => {
    const declared = Object.keys({
      ...manifest.dependencies,
      ...manifest.peerDependencies,
    });

    for (const plugin of Object.values(plugins)) {
      expect(declared).toContain(plugin);
    }
  });

  it('formats TypeScript with single quotes, semicolons and trailing commas', async () => {
    const source =
      'const list = {a:"one",b:"two",c:"three",d:"four",e:"five",f:"six",g:"seven"}';

    expect(await formatWith(source, 'example.ts')).toBe(
      [
        'const list = {',
        "  a: 'one',",
        "  b: 'two',",
        "  c: 'three',",
        "  d: 'four',",
        "  e: 'five',",
        "  f: 'six',",
        "  g: 'seven',",
        '};',
        '',
      ].join('\n'),
    );
  });

  it('sorts the keys of package.json', async () => {
    const source = '{"version":"1.0.0","name":"example"}';

    expect(await formatWith(source, 'package.json')).toBe(
      '{\n  "name": "example",\n  "version": "1.0.0"\n}\n',
    );
  });

  it('formats .editorconfig with the INI parser', async () => {
    const source = 'root=true\n\n[*]\nindent_size=2';

    expect(await formatWith(source, '.editorconfig')).toBe(
      'root=true\n\n[*]\nindent_size=2\n',
    );
  });

  it('adds trailing commas to JSONC files', async () => {
    const source = '{\n"strict":true,\n"noEmit":true}';

    expect(await formatWith(source, 'settings.jsonc')).toBe(
      '{\n  "strict": true,\n  "noEmit": true,\n}\n',
    );
  });

  it('formats tsconfig files as JSONC', async () => {
    const source = '{\n"compilerOptions":{"strict":true}}';

    expect(await formatWith(source, 'tsconfig.build.json')).toBe(
      '{\n  "compilerOptions": { "strict": true },\n}\n',
    );
  });

  it('formats .czrc as JSON', async () => {
    expect(await formatWith('{"path":"cz-git"}', '.czrc')).toBe(
      '{ "path": "cz-git" }\n',
    );
  });

  it('formats .properties files with the plugin', async () => {
    expect(await formatWith('a=1\nb   =    two', 'app.properties')).toBe(
      'a = 1\nb = two\n',
    );
  });

  it('formats TOML and XML files with the plugins', async () => {
    expect(await formatWith('[package]\nname="example"', 'Cargo.toml')).toBe(
      "[package]\nname = 'example'\n",
    );
    expect(
      await formatWith('<svg   width="1"><path d="M0"/></svg>', 'icon.svg'),
    ).toBe('<svg width="1"><path d="M0" /></svg>\n');
  });
});
