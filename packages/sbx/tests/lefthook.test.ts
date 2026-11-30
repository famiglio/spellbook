/**
 * @file Tests for the generated Lefthook configuration.
 */

import { describe, expect, it } from 'vitest';

import { parse } from 'yaml';

import { buildLefthookConfig, type LefthookOptions } from '../src/lefthook.js';

/**
 * Builds and parses a configuration.
 * @param options - The options of the configuration.
 * @returns The parsed YAML.
 */
function build(options: Partial<LefthookOptions> = {}): {
  [hook: string]: { jobs?: { name: string; run: string; glob?: string }[] };
} {
  return parse(
    buildLefthookConfig({
      manager: 'pnpm',
      tools: new Set(),
      ...options,
    }),
  ) as ReturnType<typeof build>;
}

/**
 * Lists the job names of a hook.
 * @param config - The parsed configuration.
 * @param hook - The name of the hook.
 * @returns The job names, or `undefined` without the hook.
 */
function jobNames(config: ReturnType<typeof build>, hook: string) {
  return config[hook]?.jobs?.map(({ name }) => name);
}

describe('buildLefthookConfig', () => {
  it('runs each tool in the pre-commit hook, in order', () => {
    const config = build({
      tools: new Set(['cspell', 'prettier', 'eslint', 'commitlint']),
    });

    expect(jobNames(config, 'pre-commit')).toEqual([
      'eslint',
      'prettier',
      'cspell',
    ]);
    expect(jobNames(config, 'commit-msg')).toEqual(['commitlint']);
  });

  it('leaves out the hooks of missing tools', () => {
    const config = build();

    expect(config['pre-commit']).toBeUndefined();
    expect(config['commit-msg']).toBeUndefined();
    expect(config['pre-push']).toBeUndefined();
  });

  it('never adds a pre-push hook, which belongs in CI', () => {
    const config = build({
      tools: new Set(['commitlint', 'cspell', 'eslint', 'prettier']),
    });

    expect(config['pre-push']).toBeUndefined();
  });

  it.each([
    ['pnpm', 'pnpm exec eslint', 'pnpm-lock.yaml'],
    ['npm', 'npx --no eslint', 'package-lock.json'],
    ['yarn', 'yarn eslint', 'yarn.lock'],
    ['bun', 'bunx eslint', 'bun.lock'],
  ] as const)('uses the commands of %s', (manager, eslint, lockFile) => {
    const config = build({ manager, tools: new Set(['eslint']) });

    expect(config['pre-commit']?.jobs?.[0]?.run).toMatch(
      new RegExp(`^${eslint} `),
    );
    expect(config['post-merge']?.jobs?.[0]?.glob).toBe(lockFile);
    expect(config['post-merge']?.jobs?.[0]?.run).toBe(`${manager} install`);
    expect(config['post-checkout']?.jobs?.[0]?.run).toContain(
      `-- ${lockFile} ||`,
    );
  });

  it('checks that Lefthook is installed', () => {
    expect(build()['assert_lefthook_installed']).toBe(true);
  });
});
