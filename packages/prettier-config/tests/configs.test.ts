/**
 * @file Tests that format code samples with the framework and file-type
 * configurations, and that combine them with `mergeConfigs`.
 */

import { readFileSync } from 'node:fs';
import nodePath from 'node:path';

import { afterAll, describe, expect, it } from 'vitest';

import type { Config } from 'prettier';

import {
  astro,
  multilineArrays,
  nginx,
  recommended,
  sql,
  svelte,
  tailwind,
} from '../src/configs/index.js';
import * as entry from '../src/index.js';
import { mergeConfigs } from '../src/merge/merge-configs.js';
import { recommendedOverrides } from '../src/overrides.js';
import { plugins, recommendedPlugins } from '../src/plugins.js';
import { resolvePlugin } from '../src/resolve-plugin.js';
import { baseRules } from '../src/rules.js';
import { createProject, type Project } from './helpers.js';

/**
 * Returns the paths that the configurations use for some plugins.
 *
 * @param names - Package names of the plugins.
 * @returns The resolved plugins, in the same order.
 */
function pathsOf(names: readonly string[]): string[] {
  return names.map((name) => resolvePlugin(name));
}

/**
 * Parsed `package.json` of `@famiglio/prettier-config`.
 */
const manifest = JSON.parse(
  readFileSync(new URL('../package.json', import.meta.url), 'utf8'),
) as {
  dependencies: Record<string, string>;
  devDependencies: Record<string, string>;
  peerDependencies: Record<string, string>;
  peerDependenciesMeta: Record<string, { optional?: boolean }>;
  exports: Record<string, unknown>;
};

/**
 * The configurations that add one plugin to the recommended configuration.
 */
const CONFIGS = [
  { name: 'astro', path: 'astro', config: astro, plugin: plugins.astro },
  { name: 'svelte', path: 'svelte', config: svelte, plugin: plugins.svelte },
  {
    name: 'tailwind',
    path: 'tailwind',
    config: tailwind,
    plugin: plugins.tailwindcss,
  },
  { name: 'sql', path: 'sql', config: sql, plugin: plugins.sql },
  { name: 'nginx', path: 'nginx', config: nginx, plugin: plugins.nginx },
  {
    name: 'multilineArrays',
    path: 'multiline-arrays',
    config: multilineArrays,
    plugin: plugins.multilineArrays,
  },
] as const;

/**
 * Temporary projects, deleted after the tests.
 */
const projects: Project[] = [];

/**
 * Creates a temporary project for a configuration.
 *
 * @param config - Configuration to write as `.prettierrc.json`.
 * @returns The project, deleted after the tests.
 */
function projectFor(config: Config): Project {
  const project = createProject(config);
  projects.push(project);
  return project;
}

afterAll(() => {
  for (const project of projects) {
    project.remove();
  }
});

describe('@famiglio/prettier-config (configs)', () => {
  describe.each(CONFIGS)('$name', ({ name, path, config, plugin }) => {
    it('extends the recommended configuration with one plugin', () => {
      expect(config).toMatchObject(baseRules);
      expect(config.plugins).toEqual(pathsOf([...recommendedPlugins, plugin]));
      expect(config.overrides).toEqual(
        expect.arrayContaining(recommendedOverrides),
      );
    });

    it('is exported from the package entry and its own path', () => {
      expect(entry).toHaveProperty(name, config);
      expect(manifest.exports).toHaveProperty(`./configs/${path}`);
    });

    it('lists its plugin as an optional peer and a dev dependency', () => {
      expect(manifest.peerDependencies).toHaveProperty(plugin);
      expect(manifest.peerDependenciesMeta[plugin]).toEqual({
        optional: true,
      });
      expect(manifest.devDependencies).toHaveProperty(plugin);
      expect(manifest.dependencies).not.toHaveProperty(plugin);
    });
  });

  it('formats .astro files', async () => {
    const source = '---\nconst a="one"\n---\n<div   class="x">{a}</div>';

    expect(await projectFor(astro).format(source, 'page.astro')).toBe(
      '---\nconst a = \'one\';\n---\n\n<div class="x">{a}</div>\n',
    );
  });

  it('formats .svelte files', async () => {
    const source = '<script>let a="one"</script>\n<div   class="x">{a}</div>';

    expect(await projectFor(svelte).format(source, 'Page.svelte')).toBe(
      '<script>\n  let a = \'one\';\n</script>\n\n<div class="x">{a}</div>\n',
    );
  });

  it('sorts Tailwind CSS classes in HTML and JSX', async () => {
    const project = projectFor(tailwind);

    expect(
      await project.format('<div class="p-4 flex m-2"></div>', 'index.html'),
    ).toBe('<div class="m-2 flex p-4"></div>\n');
    expect(
      await project.format(
        'export const a = <div className="p-4 flex m-2" />;',
        'a.tsx',
      ),
    ).toBe('export const a = <div className="m-2 flex p-4" />;\n');
  });

  it('formats .sql files and keeps the keyword case', async () => {
    const source = 'select a,b from t where a=1 and b=2';

    expect(await projectFor(sql).format(source, 'query.sql')).toBe(
      [
        'select',
        '  a,',
        '  b',
        'from',
        '  t',
        'where',
        '  a = 1',
        '  and b = 2',
        '',
      ].join('\n'),
    );
  });

  it('formats nginx.conf with two-space indents', async () => {
    const source = 'server{listen 80;location /{root /var/www;}}';

    expect(await projectFor(nginx).format(source, 'nginx.conf')).toBe(
      [
        'server {',
        '  listen 80;',
        '',
        '  location / {',
        '    root /var/www;',
        '  }',
        '}',
        '',
      ].join('\n'),
    );
  });

  it('keeps arrays written across lines one item per line', async () => {
    const project = projectFor(multilineArrays);

    expect(await project.format('const a = [\n1, 2, 3];', 'a.ts')).toBe(
      'const a = [\n  1,\n  2,\n  3,\n];\n',
    );
    expect(await project.format('const b = [1, 2, 3];', 'b.ts')).toBe(
      'const b = [1, 2, 3];\n',
    );
  });

  it('does not change the recommended configuration', () => {
    expect(recommended.plugins).toEqual(pathsOf(recommendedPlugins));
    expect(recommended.overrides).toEqual(recommendedOverrides);
  });
});

describe('@famiglio/prettier-config (mergeConfigs)', () => {
  it('lists every plugin once and keeps Tailwind CSS last', () => {
    const merged = mergeConfigs(tailwind, astro, svelte);

    expect(merged.plugins).toEqual(
      pathsOf([
        ...recommendedPlugins,
        plugins.astro,
        plugins.svelte,
        plugins.tailwindcss,
      ]),
    );
  });

  it('keeps Tailwind CSS last when a configuration names it', () => {
    const merged = mergeConfigs({ plugins: [plugins.tailwindcss] }, astro);

    expect(merged.plugins?.at(-1)).toBe(plugins.tailwindcss);
  });

  it('lists every override once, in order', () => {
    const merged = mergeConfigs(astro, svelte, recommended);

    expect(merged.overrides).toEqual([
      ...recommendedOverrides,
      ...(astro.overrides ?? []).slice(recommendedOverrides.length),
      ...(svelte.overrides ?? []).slice(recommendedOverrides.length),
    ]);
  });

  it('lets later options win', () => {
    const merged = mergeConfigs(
      recommended,
      { printWidth: 100 },
      { semi: false },
    );

    expect(merged).toMatchObject({
      ...baseRules,
      printWidth: 100,
      semi: false,
    });
  });

  it('leaves overrides out when no configuration has any', () => {
    expect(mergeConfigs({ semi: false })).toEqual({ semi: false, plugins: [] });
  });

  // prettier-plugin-astro 1.x changed how it parses attributes, and
  // prettier-plugin-tailwindcss 0.8.1 does not sort them yet. The fix,
  // https://github.com/tailwindlabs/prettier-plugin-tailwindcss/pull/473, is
  // merged but not released. When this test starts failing, the fix is out:
  // change `it.fails` back to `it` and update the README.
  it.fails('sorts Tailwind CSS classes in .astro files', async () => {
    const project = projectFor(mergeConfigs(tailwind, astro));

    // With prettier-plugin-astro 0.14.1, this exact output is what you get.
    expect(
      await project.format('<div class="p-4 flex m-2"></div>', 'page.astro'),
    ).toBe('<div class="m-2 flex p-4"></div>\n');
  });

  it('formats .astro files with Tailwind CSS loaded', async () => {
    const project = projectFor(mergeConfigs(tailwind, astro));

    expect(await project.format('<div   class="x"></div>', 'page.astro')).toBe(
      '<div class="x"></div>\n',
    );
  });

  it('sorts Tailwind CSS classes in .svelte files', async () => {
    const project = projectFor(mergeConfigs(svelte, tailwind));

    expect(
      await project.format('<div class="p-4 flex m-2"></div>', 'Page.svelte'),
    ).toBe('<div class="m-2 flex p-4"></div>\n');
  });
});

describe('@famiglio/prettier-config (resolvePlugin)', () => {
  it('gives every configuration absolute plugin paths', () => {
    const configs = [recommended, ...CONFIGS.map(({ config }) => config)];
    const configPlugins = configs.flatMap(({ plugins = [] }) => plugins);

    expect(configPlugins.length).toBeGreaterThan(0);
    for (const plugin of configPlugins) {
      expect(nodePath.isAbsolute(String(plugin))).toBe(true);
    }
  });

  it('keeps the name of a plugin that is not installed', () => {
    expect(resolvePlugin('prettier-plugin-not-installed')).toBe(
      'prettier-plugin-not-installed',
    );
  });
});
