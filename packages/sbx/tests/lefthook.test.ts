/**
 * @file Tests for the generated Lefthook configuration.
 */

import { describe, expect, it } from 'vitest';

import { parse } from 'yaml';

import {
  buildLefthookConfig,
  buildSpellingHook,
  type LefthookOptions,
  mergeLefthook,
  renameLegacyJobs,
} from '../src/lefthook.js';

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
      'lint',
      'fmt',
      'lint:spelling',
    ]);
    expect(jobNames(config, 'commit-msg')).toEqual(['lint:commit']);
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

  it('validates CSpell directives and shows suggestions', () => {
    const config = build({ tools: new Set(['cspell']) });

    expect(config['pre-commit']?.jobs?.[0]?.run).toBe(
      'pnpm exec cspell --no-progress --no-summary --no-must-find-files --validate-directives --show-suggestions {staged_files}',
    );
  });

  it('checks that Lefthook is installed', () => {
    expect(build()['assert_lefthook_installed']).toBe(true);
  });
});

describe('renameLegacyJobs', () => {
  it('renames the jobs of earlier versions and keeps the rest', () => {
    const existing = `# mine
pre-commit:
  jobs:
    - name: 'eslint' # keep
      run: 'mine'
    - name: 'custom'
      run: 'custom'
commit-msg:
  jobs:
    - name: commitlint
      run: commitlint --edit {1}
`;

    expect(renameLegacyJobs(existing)).toBe(`# mine
pre-commit:
  jobs:
    - name: 'lint' # keep
      run: 'mine'
    - name: 'custom'
      run: 'custom'
commit-msg:
  jobs:
    - name: lint:commit
      run: commitlint --edit {1}
`);
  });

  it('keeps an old job when its hook already has the new name', () => {
    const existing = `pre-commit:
  jobs:
    - name: 'lint'
      run: 'a'
    - name: 'eslint'
      run: 'b'
`;

    expect(renameLegacyJobs(existing)).toBe(existing);
  });

  it('returns text that is not valid YAML unchanged', () => {
    expect(renameLegacyJobs('a: [')).toBe('a: [');
  });
});

describe('mergeLefthook', () => {
  it('updates the jobs of earlier versions instead of adding new ones', () => {
    const existing = buildLefthookConfig({
      manager: 'pnpm',
      tools: new Set(['eslint', 'cspell', 'commitlint']),
    })
      .replace("name: 'lint'", "name: 'eslint'")
      .replace("name: 'lint:spelling'", "name: 'cspell'")
      .replace("name: 'lint:commit'", "name: 'commitlint'");
    const incoming = buildLefthookConfig({
      manager: 'pnpm',
      tools: new Set(['eslint', 'cspell', 'commitlint']),
    });

    const merged = parse(
      mergeLefthook(existing, incoming, { force: false }),
    ) as ReturnType<typeof build>;
    expect(jobNames(merged, 'pre-commit')).toEqual(['lint', 'lint:spelling']);
    expect(jobNames(merged, 'commit-msg')).toEqual(['lint:commit']);
  });
});

describe('buildSpellingHook', () => {
  it('holds only the spelling job of the pre-commit hook', () => {
    const config = parse(buildSpellingHook('pnpm')) as ReturnType<typeof build>;

    expect(Object.keys(config)).toEqual(['pre-commit']);
    expect(config['pre-commit']).toEqual({
      jobs: [
        {
          name: 'lint:spelling',
          run: 'pnpm exec cspell --no-progress --no-summary --no-must-find-files --validate-directives --show-suggestions {staged_files}',
          fail_text:
            'Fix the misspelling or add the word to the CSpell dictionary.',
        },
      ],
    });
  });
});
