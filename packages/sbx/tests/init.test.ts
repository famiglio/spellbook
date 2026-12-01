/**
 * @file Tests for the `spellbookx init` command.
 */

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import Module from 'node:module';
import path from 'node:path';

import { afterEach, describe, expect, it, vi } from 'vitest';

import { init, INIT_HELP_TEXT, TOOL_NAMES, TOOLS } from '../src/index.js';
import { createContext, createProject, removeProjects } from './helpers.js';

/**
 * A pnpm project with no packages installed.
 */
const EMPTY_PROJECT = {
  'package.json': { name: 'demo', packageManager: 'pnpm@10' },
};

/**
 * Installed copies of the packages whose files are copied.
 */
const INSTALLED = {
  'node_modules/@famiglio/editorconfig/package.json': {
    name: '@famiglio/editorconfig',
    exports: { './.editorconfig': './.editorconfig' },
  },
  'node_modules/@famiglio/editorconfig/.editorconfig': 'root = true\n',
  'node_modules/@famiglio/vscode-config/package.json': {
    name: '@famiglio/vscode-config',
    exports: {
      './settings.json': './settings.json',
      './extensions.json': './extensions.json',
    },
  },
  'node_modules/@famiglio/prettier-config/package.json': {
    name: '@famiglio/prettier-config',
    type: 'module',
    exports: { './prettierignore': './prettierignore.js' },
  },
  'node_modules/@famiglio/prettier-config/prettierignore.js':
    "export const prettierIgnoreFile = '**/dist/**\\n**/*.log\\n';\n",
  'node_modules/@famiglio/vscode-config/settings.json': '{ "a": 1 }\n',
  'node_modules/@famiglio/vscode-config/extensions.json':
    '{ "recommendations": ["b"] }\n',
};

/**
 * A pnpm project with the packages whose files are copied installed.
 */
const PROJECT = { ...EMPTY_PROJECT, ...INSTALLED };

/**
 * Reads a file of a project.
 * @param root - The project folder.
 * @param file - The file, relative to the folder.
 * @returns The content of the file.
 */
function read(root: string, file: string): string {
  return readFileSync(path.join(root, file), 'utf8');
}

/**
 * Reads every file of a project, to check that nothing changed.
 * @param root - The project folder.
 * @returns The content of each file, keyed by its path.
 */
function snapshot(root: string): Record<string, string> {
  return Object.fromEntries(
    readdirSync(root, { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile())
      .map((entry) => {
        const file = path.join(entry.parentPath, entry.name);
        return [path.relative(root, file), readFileSync(file, 'utf8')];
      }),
  );
}

afterEach(removeProjects);

describe('spellbookx init', () => {
  it('prints its help with --help', () => {
    const context = createContext();

    expect(init(['--help'], context)).toBe(0);
    expect(context.out()).toBe(INIT_HELP_TEXT);
  });

  it('lists every tool in its help', () => {
    for (const name of TOOL_NAMES) expect(INIT_HELP_TEXT).toContain(name);
  });

  it('fails when no tool is named', () => {
    const context = createContext(createProject(PROJECT));

    expect(init([], context)).toBe(1);
    expect(context.err()).toContain('name at least one tool');
    expect(context.calls).toEqual([]);
  });

  it('fails on an unknown tool, before it installs anything', () => {
    const context = createContext(createProject(PROJECT));

    expect(init(['eslint', 'nope'], context)).toBe(1);
    expect(context.err()).toContain('unknown tool: nope');
    expect(context.calls).toEqual([]);
  });

  it('fails on an unknown option', () => {
    const context = createContext(createProject(PROJECT));

    expect(init(['eslint', '--nope'], context)).toBe(1);
    expect(context.err()).toContain("Unknown option '--nope'");
  });

  it('fails without a package.json', () => {
    const context = createContext(createProject({}));

    expect(init(['eslint'], context)).toBe(1);
    expect(context.err()).toContain('no package.json');
    expect(context.calls).toEqual([]);
  });

  it('installs the dependencies of every tool with one command', () => {
    const root = createProject(PROJECT);
    const context = createContext(root);

    expect(init(['eslint', 'cspell'], context)).toBe(0);
    expect(context.calls).toEqual([
      {
        command: 'pnpm',
        args: [
          'add',
          '-D',
          ...TOOLS.eslint.dependencies,
          ...TOOLS.cspell.dependencies,
        ],
        cwd: root,
      },
    ]);
  });

  it.each([
    ['commitlint', 'commitlint.config.mjs', '@famiglio/commitlint-config'],
    ['cz', 'cz.config.mjs', '@famiglio/cz-config'],
    ['czg', 'cz.config.mjs', '@famiglio/cz-config'],
    ['eslint', 'eslint.config.mjs', '@famiglio/eslint-plugin'],
    ['prettier', 'prettier.config.mjs', '@famiglio/prettier-config'],
  ])('creates the configuration file of %s', (tool, file, packageName) => {
    const root = createProject(PROJECT);
    const context = createContext(root);

    expect(init([tool], context)).toBe(0);
    expect(read(root, file)).toContain(`from '${packageName}'`);
    expect(context.out()).toContain(`Created ${file}`);
  });

  it('creates the CSpell configuration in .config/ with a project dictionary', () => {
    const root = createProject(PROJECT);
    const context = createContext(root);

    expect(init(['cspell'], context)).toBe(0);
    const config = read(root, '.config/cspell.yaml');
    expect(config).toContain("- '@famiglio/cspell-config'");
    expect(config).toContain("path: './cspell/project-words.txt'");
    expect(config).toContain('addWords: true');
    expect(read(root, '.config/cspell/project-words.txt')).toBe('');
    expect(context.out()).toContain('Created .config/cspell.yaml');
    expect(context.out()).toContain('Created .config/cspell/project-words.txt');
  });

  it('adds the lint:spelling script to package.json', () => {
    const root = createProject({
      ...PROJECT,
      'package.json': {
        ...EMPTY_PROJECT['package.json'],
        scripts: { test: 'vitest' },
      },
    });
    const context = createContext(root);

    expect(init(['cspell'], context)).toBe(0);
    expect(JSON.parse(read(root, 'package.json'))).toMatchObject({
      scripts: {
        test: 'vitest',
        'lint:spelling':
          'cspell --no-progress --no-summary --validate-directives --show-suggestions .',
      },
    });
  });

  it('adds the spelling job to an existing Lefthook configuration', () => {
    const root = createProject({
      ...PROJECT,
      '.config/lefthook.yml':
        "# mine\npre-commit:\n  jobs:\n    - name: 'lint'\n      run: 'eslint'\n",
    });
    const context = createContext(root);

    expect(init(['cspell', '--skip-install'], context)).toBe(0);
    const config = read(root, '.config/lefthook.yml');
    expect(config).toMatch(/^# mine\n/);
    expect(config.indexOf("- name: 'lint'")).toBeLessThan(
      config.indexOf("- name: 'lint:spelling'"),
    );
    expect(config).toContain('--validate-directives --show-suggestions');
    // Only the job: the other settings of the project stay as they are.
    expect(config).not.toContain('piped');
    expect(config).not.toContain('post-merge');
    expect(context.out()).toContain('Merged .config/lefthook.yml');
  });

  it('renames the spelling job of an earlier version instead of adding one', () => {
    const root = createProject({
      ...PROJECT,
      'lefthook.yml':
        "pre-commit:\n  jobs:\n    - name: 'cspell'\n      run: 'mine'\n",
    });
    const context = createContext(root);

    expect(init(['cspell', '--skip-install'], context)).toBe(0);
    expect(read(root, 'lefthook.yml')).toBe(
      "pre-commit:\n  jobs:\n    - name: 'lint:spelling'\n      run: 'mine'\n      fail_text: 'Fix the misspelling or add the word to the CSpell dictionary.'\n",
    );
  });

  it('creates no Lefthook configuration when the project has none', () => {
    const root = createProject(PROJECT);
    const context = createContext(root);

    expect(init(['cspell', '--skip-install'], context)).toBe(0);
    expect(existsSync(path.join(root, 'lefthook.yml'))).toBe(false);
    expect(context.out()).not.toContain('lefthook');
  });

  it.each([
    ['lefthook', 'cspell'],
    ['cspell', 'lefthook'],
  ])('adds the spelling job once with init %s %s', (first, second) => {
    const root = createProject(PROJECT);
    const context = createContext(root);

    expect(init([first, second, '--skip-install'], context)).toBe(0);
    const config = read(root, 'lefthook.yml');
    expect(config.match(/- name: 'lint:spelling'/g)).toHaveLength(1);
  });

  it.each(['cspell.config.mjs', 'cspell.json', '.config/cspell.json'])(
    'creates no CSpell file when %s already exists',
    (file) => {
      const root = createProject({ ...PROJECT, [file]: '{}' });
      const context = createContext(root);

      expect(init(['cspell'], context)).toBe(0);
      expect(existsSync(path.join(root, '.config/cspell.yaml'))).toBe(false);
      expect(
        existsSync(path.join(root, '.config/cspell/project-words.txt')),
      ).toBe(false);
      expect(context.out()).toContain(`${file} already exists`);
    },
  );

  it('keeps the project words when the CSpell configuration is overwritten', () => {
    const root = createProject({
      ...PROJECT,
      '.config/cspell.yaml': 'mine\n',
      '.config/cspell/project-words.txt': 'famiglio\n',
    });
    const context = createContext(root);

    expect(init(['cspell', '--force'], context)).toBe(0);
    expect(read(root, '.config/cspell.yaml')).toContain(
      '@famiglio/cspell-config',
    );
    expect(read(root, '.config/cspell/project-words.txt')).toBe('famiglio\n');
  });

  it('copies the .editorconfig file from the installed package', () => {
    const root = createProject(PROJECT);
    const context = createContext(root);

    expect(init(['editorconfig'], context)).toBe(0);
    expect(read(root, '.editorconfig')).toBe('root = true\n');
  });

  it('copies the VS Code settings and extensions into .vscode/', () => {
    const root = createProject(PROJECT);
    const context = createContext(root);

    expect(init(['vscode'], context)).toBe(0);
    expect(read(root, '.vscode/settings.json')).toBe('{ "a": 1 }\n');
    expect(read(root, '.vscode/extensions.json')).toBe(
      '{ "recommendations": ["b"] }\n',
    );
  });

  it('merges an existing .editorconfig', () => {
    const root = createProject({
      ...PROJECT,
      '.editorconfig': '[*]\nindent_size=4\n',
    });
    const context = createContext(root);

    expect(init(['editorconfig', '--skip-install'], context)).toBe(0);
    expect(read(root, '.editorconfig')).toBe(
      'root = true\n\n[*]\nindent_size=4\n',
    );
    expect(context.out()).toContain('Merged .editorconfig');
  });

  it('merges the existing VS Code settings and extensions', () => {
    const root = createProject({
      ...PROJECT,
      '.vscode/settings.json': '{\n  // mine\n  "a": 0,\n  "c": 3\n}\n',
      '.vscode/extensions.json': '{ "recommendations": ["mine"] }',
    });
    const context = createContext(root);

    expect(init(['vscode', '--skip-install'], context)).toBe(0);
    expect(read(root, '.vscode/settings.json')).toBe(
      '{\n  // mine\n  "a": 0,\n  "c": 3\n}\n',
    );
    expect(context.out()).toContain(
      'Kept .vscode/settings.json: it is already up to date',
    );
    expect(read(root, '.vscode/extensions.json')).toContain('"mine"');
    expect(read(root, '.vscode/extensions.json')).toContain('"b"');
    expect(context.out()).toContain('Merged .vscode/extensions.json');
  });

  it('uses the package values in a merge with --force', () => {
    const root = createProject({
      ...PROJECT,
      '.vscode/settings.json': '{ "a": 0, "c": 3 }',
    });
    const context = createContext(root);

    expect(init(['vscode', '--skip-install', '--force'], context)).toBe(0);
    expect(read(root, '.vscode/settings.json')).toBe('{ "a": 1, "c": 3 }');
  });

  it('fails without changing a file that cannot be merged', () => {
    const root = createProject({
      ...PROJECT,
      '.vscode/settings.json': '{ "a": ',
    });
    const context = createContext(root);

    expect(init(['vscode', '--skip-install'], context)).toBe(1);
    expect(context.err()).toContain('could not merge .vscode/settings.json');
    expect(read(root, '.vscode/settings.json')).toBe('{ "a": ');
    expect(context.out()).toContain('Created .vscode/extensions.json');
  });

  it('creates the .prettierignore of the package', () => {
    const root = createProject(PROJECT);
    const context = createContext(root);

    expect(init(['prettier'], context)).toBe(0);
    expect(read(root, '.prettierignore')).toBe('**/dist/**\n**/*.log\n');
    expect(context.out()).toContain('Created .prettierignore');
  });

  it('adds the missing patterns to an existing .prettierignore', () => {
    const root = createProject({
      ...PROJECT,
      '.prettierignore': '# mine\nfixtures/\n**/*.log\n',
    });
    const context = createContext(root);

    expect(init(['prettier'], context)).toBe(0);
    expect(read(root, '.prettierignore')).toBe(
      '# mine\nfixtures/\n**/*.log\n\n# @famiglio/prettier-config\n**/dist/**\n',
    );
    expect(context.out()).toContain('Merged .prettierignore');
  });

  it('adds the Prettier plugins to publicHoistPattern with pnpm', () => {
    const root = createProject({
      ...PROJECT,
      'pnpm-workspace.yaml': "packages:\n  - 'packages/*'\n",
    });
    const context = createContext(root);

    expect(init(['prettier'], context)).toBe(0);
    expect(read(root, 'pnpm-workspace.yaml')).toBe(
      "packages:\n  - 'packages/*'\n\npublicHoistPattern:\n  - '*prettier-plugin-*'\n  - '@prettier/plugin-*'\n",
    );
    expect(context.out()).toContain('Merged pnpm-workspace.yaml');
    expect(context.calls[0]?.args).toContain('-w');
  });

  it('allows the lefthook install script with pnpm, before it installs', () => {
    const root = createProject({
      ...PROJECT,
      'pnpm-workspace.yaml': "packages:\n  - 'packages/*'\n",
    });
    let settings = '';
    const context = {
      ...createContext(root),
      exec: () => {
        settings = read(root, 'pnpm-workspace.yaml');
        return 0;
      },
    };

    expect(init(['lefthook', 'prettier'], context)).toBe(0);
    expect(settings).toBe(
      "packages:\n  - 'packages/*'\n\nallowBuilds:\n  lefthook: true\n\npublicHoistPattern:\n  - '*prettier-plugin-*'\n  - '@prettier/plugin-*'\n",
    );
  });

  it('writes the pnpm settings before it installs', () => {
    const root = createProject(PROJECT);
    let hasSettings = false;
    const context = {
      ...createContext(root),
      exec: () => {
        hasSettings = existsSync(path.join(root, 'pnpm-workspace.yaml'));
        return 0;
      },
    };

    expect(init(['prettier'], context)).toBe(0);
    expect(hasSettings).toBe(true);
  });

  it('uses the pnpm-workspace.yaml of a parent folder', () => {
    const root = createProject({
      'pnpm-workspace.yaml': "packages:\n  - 'packages/*'\n",
      ...Object.fromEntries(
        Object.entries(PROJECT).map(([file, content]) => [
          `packages/app/${file}`,
          content,
        ]),
      ),
    });
    const app = path.join(root, 'packages/app');
    const context = createContext(app);

    expect(init(['prettier', '--skip-install'], context)).toBe(0);
    expect(read(root, 'pnpm-workspace.yaml')).toContain('publicHoistPattern');
    expect(existsSync(path.join(app, 'pnpm-workspace.yaml'))).toBe(false);
    expect(context.out()).toContain('Merged ../../pnpm-workspace.yaml');
    expect(context.out()).toContain('Run pnpm install');
  });

  it('leaves pnpm-workspace.yaml alone with other package managers', () => {
    const root = createProject({
      ...INSTALLED,
      'package.json': { name: 'demo', packageManager: 'npm@11' },
    });
    const context = createContext(root);

    expect(init(['prettier'], context)).toBe(0);
    expect(existsSync(path.join(root, 'pnpm-workspace.yaml'))).toBe(false);
  });

  it('stops before installing when pnpm-workspace.yaml is invalid', () => {
    const root = createProject({
      ...PROJECT,
      'pnpm-workspace.yaml': 'publicHoistPattern: nope\n',
    });
    const context = createContext(root);

    expect(init(['prettier'], context)).toBe(1);
    expect(context.err()).toContain(
      'publicHoistPattern in pnpm-workspace.yaml is not a list',
    );
    expect(context.calls).toEqual([]);
  });

  it('creates lefthook.yml with the jobs of the tools', () => {
    const root = createProject({
      ...PROJECT,
      'package.json': {
        ...EMPTY_PROJECT['package.json'],
        scripts: { lint: 'eslint .' },
        devDependencies: { cspell: '10' },
      },
    });
    const context = createContext(root);

    expect(init(['lefthook', 'eslint', '--skip-install'], context)).toBe(0);
    const config = read(root, 'lefthook.yml');
    expect(config).toContain(
      "run: 'pnpm exec eslint --no-warn-ignored --fix {staged_files}'",
    );
    expect(config).toContain("- name: 'lint:spelling'");
    expect(config).not.toContain("- name: 'fmt'");
    expect(config).not.toContain('pre-push:');
    expect(context.out()).toContain('Run pnpm exec lefthook install');
  });

  it('adds the prepare script to package.json', () => {
    const root = createProject(PROJECT);
    const context = createContext(root);

    expect(init(['lefthook', '--skip-install'], context)).toBe(0);
    expect(JSON.parse(read(root, 'package.json'))).toMatchObject({
      scripts: { prepare: 'lefthook install' },
    });
  });

  it('keeps an existing prepare script', () => {
    const root = createProject({
      ...PROJECT,
      'package.json': {
        ...EMPTY_PROJECT['package.json'],
        scripts: { prepare: 'husky' },
      },
    });
    const context = createContext(root);

    expect(init(['lefthook', '--skip-install'], context)).toBe(0);
    expect(JSON.parse(read(root, 'package.json'))).toMatchObject({
      scripts: { prepare: 'husky' },
    });
  });

  it('merges the jobs into an existing .config/lefthook.yml', () => {
    const root = createProject({
      ...PROJECT,
      '.config/lefthook.yml':
        "# mine\npre-commit:\n  jobs:\n    - name: 'eslint'\n      run: 'mine'\n",
    });
    const context = createContext(root);

    expect(
      init(['lefthook', 'eslint', 'cspell', '--skip-install'], context),
    ).toBe(0);
    const config = read(root, '.config/lefthook.yml');
    expect(config).toMatch(/^# mine\n/);
    expect(config).toContain("run: 'mine'");
    // The job of an earlier version is renamed, not added a second time.
    expect(config).toContain("- name: 'lint'");
    expect(config).not.toContain("- name: 'eslint'");
    expect(config).toContain("- name: 'lint:spelling'");
    expect(config).toContain('post-merge:');
    expect(existsSync(path.join(root, 'lefthook.yml'))).toBe(false);
    expect(context.out()).toContain('Merged .config/lefthook.yml');
  });

  it('keeps a Lefthook configuration in another format', () => {
    const root = createProject({ ...PROJECT, 'lefthook.toml': '' });
    const context = createContext(root);

    expect(init(['lefthook', '--skip-install'], context)).toBe(0);
    expect(existsSync(path.join(root, 'lefthook.yml'))).toBe(false);
    expect(context.out()).toContain('lefthook.toml already exists');
  });

  it('installs the Git hooks after writing lefthook.yml', () => {
    const root = createProject(PROJECT);
    let hasConfig = false;
    const base = createContext(root);
    const context = {
      ...base,
      exec: (command: string, args: readonly string[], cwd: string) => {
        if (args.includes('lefthook') && args.includes('install')) {
          hasConfig = existsSync(path.join(root, 'lefthook.yml'));
        }
        return base.exec(command, args, cwd);
      },
    };

    expect(init(['lefthook'], context)).toBe(0);
    expect(
      base.calls.map(({ command, args }) => [command, ...args].join(' ')),
      // allowBuilds creates pnpm-workspace.yaml, which makes the folder a
      // workspace root: pnpm then needs -w.
    ).toEqual(['pnpm add -D -w lefthook', 'pnpm exec lefthook install']);
    expect(hasConfig).toBe(true);
  });

  it('replaces the example lefthook.yml that the lefthook package writes', () => {
    const root = createProject({
      ...PROJECT,
      'lefthook.yml': '# EXAMPLE USAGE:\n#\n# pre-push:\n#   jobs: []\n',
    });
    const context = createContext(root);

    expect(init(['lefthook', 'eslint', '--skip-install'], context)).toBe(0);
    expect(read(root, 'lefthook.yml')).toContain("- name: 'lint'");
    expect(context.err()).toBe('');
  });

  it('fails when the Git hooks cannot be installed', () => {
    const root = createProject(PROJECT);
    let count = 0;
    const context = {
      ...createContext(root),
      exec: () => (count++ === 0 ? 0 : 2),
    };

    expect(init(['lefthook'], context)).toBe(1);
    expect(context.err()).toContain('pnpm exited with code 2');
  });

  it('sets up cz once when both cz and czg are named', () => {
    const root = createProject(PROJECT);
    const context = createContext(root);

    expect(init(['cz', 'czg'], context)).toBe(0);
    expect(context.out().match(/Created cz\.config\.mjs/g)).toHaveLength(1);
    expect(context.calls[0]?.args).toEqual([
      'add',
      '-D',
      ...TOOLS.cz.dependencies,
    ]);
  });

  it('keeps a configuration file that already exists', () => {
    const root = createProject({ ...PROJECT, 'eslint.config.mjs': 'mine' });
    const context = createContext(root);

    expect(init(['eslint'], context)).toBe(0);
    expect(read(root, 'eslint.config.mjs')).toBe('mine');
    expect(context.out()).toContain('use --force to overwrite it');
  });

  it('overwrites a configuration file that already exists with --force', () => {
    const root = createProject({ ...PROJECT, 'eslint.config.mjs': 'mine' });
    const context = createContext(root);

    expect(init(['eslint', '--force'], context)).toBe(0);
    expect(read(root, 'eslint.config.mjs')).toContain(
      '@famiglio/eslint-plugin',
    );
    expect(context.out()).toContain('Overwrote eslint.config.mjs');
  });

  it('keeps another configuration file of the tool, even with --force', () => {
    const root = createProject({ ...PROJECT, '.prettierrc.json': '{}' });
    const context = createContext(root);

    expect(init(['prettier', '--force'], context)).toBe(0);
    expect(existsSync(path.join(root, 'prettier.config.mjs'))).toBe(false);
    expect(context.out()).toContain('.prettierrc.json already exists');
  });

  it('keeps a configuration in a package.json field', () => {
    const root = createProject({
      ...PROJECT,
      'package.json': { ...EMPTY_PROJECT['package.json'], prettier: 'x' },
    });
    const context = createContext(root);

    expect(init(['prettier'], context)).toBe(0);
    expect(existsSync(path.join(root, 'prettier.config.mjs'))).toBe(false);
    expect(context.out()).toContain('the "prettier" field of package.json');
  });

  it('creates the files without installing with --skip-install', () => {
    const root = createProject(PROJECT);
    const context = createContext(root);

    expect(init(['eslint', '--skip-install'], context)).toBe(0);
    expect(context.calls).toEqual([]);
    expect(existsSync(path.join(root, 'eslint.config.mjs'))).toBe(true);
  });

  it('stops when the install fails', () => {
    const root = createProject(PROJECT);
    const context = createContext(root, 1);

    expect(init(['eslint'], context)).toBe(1);
    expect(context.err()).toContain('pnpm exited with code 1');
    expect(existsSync(path.join(root, 'eslint.config.mjs'))).toBe(false);
  });

  it('ignores packages that only NODE_PATH can find', () => {
    // pnpm sets NODE_PATH for the binaries that it runs. A copy of the package
    // there is not the one that the project installed.
    const elsewhere = createProject(INSTALLED);
    const root = createProject(EMPTY_PROJECT);
    const context = createContext(root);
    // Node.js reads NODE_PATH once, so its lookup paths must be rebuilt.
    const { _initPaths: initPaths } = Module as unknown as {
      _initPaths: () => void;
    };
    vi.stubEnv('NODE_PATH', path.join(elsewhere, 'node_modules'));
    initPaths();

    try {
      expect(init(['editorconfig', '--skip-install'], context)).toBe(1);
      expect(context.err()).toContain(
        '@famiglio/editorconfig is not installed',
      );
    } finally {
      vi.unstubAllEnvs();
      initPaths();
    }
  });

  it('fails when a file to copy is not installed', () => {
    const root = createProject(EMPTY_PROJECT);
    const context = createContext(root);

    expect(init(['editorconfig', 'eslint', '--skip-install'], context)).toBe(1);
    expect(context.err()).toContain('could not create .editorconfig');
    expect(context.err()).toContain('@famiglio/editorconfig is not installed');
    expect(context.err()).not.toContain('Require stack');
    expect(existsSync(path.join(root, 'eslint.config.mjs'))).toBe(true);
  });

  describe('--dry-run', () => {
    it('changes nothing and runs nothing', () => {
      const root = createProject({
        ...PROJECT,
        'pnpm-workspace.yaml': "packages:\n  - 'packages/*'\n",
      });
      const before = snapshot(root);
      const context = createContext(root);

      expect(
        init(['eslint', 'prettier', 'lefthook', '--dry-run'], context),
      ).toBe(0);
      expect(snapshot(root)).toEqual(before);
      expect(context.calls).toEqual([]);
    });

    it('reports what it would do', () => {
      const root = createProject(PROJECT);
      const context = createContext(root);

      expect(init(['eslint', 'lefthook', '-n'], context)).toBe(0);
      const out = context.out();
      expect(out).toContain('Would create pnpm-workspace.yaml');
      // A real run creates pnpm-workspace.yaml first, so pnpm needs -w.
      expect(out).toContain(
        'Would install with pnpm add -D -w @famiglio/eslint-plugin eslint',
      );
      expect(out).toContain('Would create eslint.config.mjs');
      expect(out).toContain('Would create lefthook.yml');
      expect(out).toContain('Would merge package.json');
      expect(out).toContain('Would run pnpm exec lefthook install');
      expect(out).toContain('Dry run, nothing was changed. Planned: ');
      expect(out).not.toContain('Done:');
    });

    it('tells which merged files would change', () => {
      const root = createProject({
        ...PROJECT,
        '.editorconfig': '[*]\nindent_size = 4\n',
        '.vscode/settings.json': '{ "a": 1 }\n',
      });
      const context = createContext(root);

      expect(init(['editorconfig', 'vscode', '--dry-run'], context)).toBe(0);
      expect(context.out()).toContain('Would merge .editorconfig');
      expect(context.out()).toContain(
        'Kept .vscode/settings.json: it is already up to date',
      );
      expect(read(root, '.editorconfig')).toBe('[*]\nindent_size = 4\n');
    });

    it('reports the overwrites of --force', () => {
      const root = createProject({ ...PROJECT, 'eslint.config.mjs': 'mine' });
      const context = createContext(root);

      expect(init(['eslint', '--force', '--dry-run'], context)).toBe(0);
      expect(context.out()).toContain('Would overwrite eslint.config.mjs');
      expect(read(root, 'eslint.config.mjs')).toBe('mine');
    });

    it('plans the files of packages that the install would add', () => {
      const root = createProject(EMPTY_PROJECT);
      const context = createContext(root);

      expect(init(['editorconfig', '--dry-run'], context)).toBe(0);
      expect(context.out()).toContain(
        'Would create .editorconfig, from @famiglio/editorconfig once it is installed',
      );
      expect(context.err()).toBe('');
    });

    it('reports the errors that a run with --skip-install would have', () => {
      const root = createProject(EMPTY_PROJECT);
      const context = createContext(root);

      expect(
        init(['editorconfig', '--skip-install', '--dry-run'], context),
      ).toBe(1);
      expect(context.err()).toContain(
        '@famiglio/editorconfig is not installed',
      );
      expect(existsSync(path.join(root, '.editorconfig'))).toBe(false);
    });
  });

  describe('--auto', () => {
    it('sets up every tool once in a Git repository', () => {
      const root = createProject({ ...PROJECT, '.git/HEAD': 'ref: x\n' });
      const context = createContext(root);

      expect(init(['--auto', '--skip-install'], context)).toBe(0);
      expect(context.out()).toContain(
        'Setting up commitlint, cspell, czg, editorconfig, eslint, lefthook, prettier, vscode',
      );
      for (const file of [
        'commitlint.config.mjs',
        '.config/cspell.yaml',
        'cz.config.mjs',
        '.editorconfig',
        'eslint.config.mjs',
        'lefthook.yml',
        'prettier.config.mjs',
        '.vscode/settings.json',
      ]) {
        expect(existsSync(path.join(root, file)), file).toBe(true);
      }
    });

    it('installs the packages of every tool with one command', () => {
      const root = createProject({ ...PROJECT, '.git/HEAD': 'ref: x\n' });
      const context = createContext(root);

      expect(init(['--auto'], context)).toBe(0);
      expect(context.calls[0]?.args).toEqual(
        expect.arrayContaining([
          '@famiglio/eslint-plugin',
          '@famiglio/cspell-config',
          'lefthook',
          '@famiglio/vscode-config',
        ]),
      );
    });

    it('leaves out lefthook outside a Git repository', () => {
      const root = createProject(PROJECT);
      const context = createContext(root);

      expect(init(['--auto', '--skip-install'], context)).toBe(0);
      expect(context.out()).toContain(
        'Skipped lefthook: the project is not in a Git repository',
      );
      expect(existsSync(path.join(root, 'lefthook.yml'))).toBe(false);
      expect(existsSync(path.join(root, 'eslint.config.mjs'))).toBe(true);
    });

    it('works with --dry-run', () => {
      const root = createProject(PROJECT);
      const before = snapshot(root);
      const context = createContext(root);

      expect(init(['-a', '-n'], context)).toBe(0);
      expect(snapshot(root)).toEqual(before);
      expect(context.calls).toEqual([]);
      expect(context.out()).toContain('Would create eslint.config.mjs');
    });

    it('refuses tool names together with --auto', () => {
      const root = createProject(PROJECT);
      const context = createContext(root);

      expect(init(['eslint', '--auto'], context)).toBe(1);
      expect(context.err()).toContain(
        'name the tools or pass --auto, not both',
      );
      expect(context.calls).toEqual([]);
    });
  });
});
