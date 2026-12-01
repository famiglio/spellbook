/**
 * @file The tools that `spellbookx init` can set up.
 */

import type { WorkspacePackageManager } from '@famiglio/shared-spells/discover-workspace-scopes';

import {
  buildLefthookConfig,
  buildSpellingHook,
  type LefthookOptions,
  mergeLefthook,
} from './lefthook.js';
import { mergeEditorconfig } from './merge/editorconfig.js';
import { mergeJson } from './merge/json.js';
import { createLinesMerge } from './merge/lines.js';
import type { Merge } from './merge/types.js';
import type { PnpmSettings } from './pnpm-workspace.js';

/**
 * Names of the tools, as typed after `spellbookx init`.
 */
export const TOOL_NAMES = [
  'commitlint',
  'cspell',
  'cz',
  'czg',
  'editorconfig',
  'eslint',
  'lefthook',
  'prettier',
  'vscode',
] as const;

/**
 * Name of a tool, as typed after `spellbookx init`.
 */
export type ToolName = (typeof TOOL_NAMES)[number];

/**
 * What a generated configuration file can depend on.
 */
export interface GenerateOptions {
  /**
   * The package manager of the project.
   */
  manager: WorkspacePackageManager;
  /**
   * The tools named after `spellbookx init`.
   */
  toolNames: ReadonlySet<ToolName>;
  /**
   * The `package.json` of the project.
   */
  packageJson: Readonly<Record<string, unknown>>;
}

/**
 * Where the content of a configuration file comes from.
 */
export type ToolFileSource =
  | {
      /**
       * The content is written as it is.
       */
      content: string;
    }
  | {
      /**
       * The content is copied from this file of an installed package, for
       * example `@famiglio/editorconfig/.editorconfig`.
       */
      copyFrom: string;
    }
  | {
      /**
       * The content is built for the project.
       */
      generate: (options: GenerateOptions) => string;
    }
  | {
      /**
       * The content is a string exported by a module of an installed package.
       */
      exportFrom: {
        /**
         * The module, for example `@famiglio/prettier-config/prettierignore`.
         */
        module: string;
        /**
         * The name of the export, for example `prettierIgnoreFile`.
         */
        name: string;
      };
    };

/**
 * A configuration file that a tool needs.
 */
export interface ToolFile {
  /**
   * The file to create, relative to the project root.
   */
  path: string;
  /**
   * Where the content of the file comes from.
   */
  source: ToolFileSource;
  /**
   * Other files that do the same job. If one of them exists, the tool is
   * already configured and the file is not created.
   */
  alternatives: readonly string[];
  /**
   * Other files that {@link ToolFile.merge} can merge into. If one of them
   * exists, it is merged instead of creating the file.
   */
  mergeInto?: readonly string[];
  /**
   * The `package.json` field that can hold the same configuration.
   */
  packageJsonField?: string;
  /**
   * Merges the incoming file into an existing one. Files without it are kept
   * as they are when they exist, unless `--force` is passed.
   */
  merge?: Merge;
  /**
   * Only merges into an existing file, and never creates one. Without an
   * existing file, nothing is written and nothing is reported: the file
   * belongs to another tool, which is not set up.
   */
  mergeOnly?: boolean;
}

/**
 * How to set up a tool.
 */
export interface Tool {
  /**
   * The name of the tool.
   */
  name: ToolName;
  /**
   * What the tool does, in a few words, for the interactive installer.
   */
  description: string;
  /**
   * The development dependencies to install.
   */
  dependencies: readonly string[];
  /**
   * The configuration files to create.
   */
  files: readonly ToolFile[];
  /**
   * Items of list settings, and entries of mapping settings, that
   * `pnpm-workspace.yaml` must contain when the project uses pnpm. They are
   * written before the packages are installed.
   */
  pnpmSettings?: PnpmSettings;
  /**
   * A binary of the installed packages to run, with its arguments, after the
   * files are written. It does not run with `--skip-install`.
   */
  afterInstall?: readonly string[];
}

/**
 * Builds the names of a configuration file with each JavaScript extension.
 * @param base - The name without the extension, for example `eslint.config`.
 * @returns The names, for example `eslint.config.js` and `eslint.config.mjs`.
 */
function withScriptExtensions(base: string): string[] {
  return ['js', 'cjs', 'mjs', 'ts', 'cts', 'mts'].map(
    (ext) => `${base}.${ext}`,
  );
}

/**
 * Builds the names of a `.*rc` file with each extension.
 * @param base - The name of the file, for example `.prettierrc`.
 * @returns The name alone and with each JSON, YAML and script extension.
 */
function rcFiles(base: string): string[] {
  return [
    base,
    ...['json', 'json5', 'yaml', 'yml', 'toml'].map((ext) => `${base}.${ext}`),
    ...withScriptExtensions(base),
  ];
}

/**
 * Content of a configuration file that re-exports a package.
 * @param packageName - The package to re-export.
 * @returns The content of the file.
 */
function reExport(packageName: string): string {
  return `export { default } from '${packageName}';\n`;
}

/**
 * Content of the ESLint configuration file.
 */
const ESLINT_CONFIG = `import { defineConfig } from 'eslint/config';
import famiglio from '@famiglio/eslint-plugin';

export default defineConfig([famiglio.configs.recommended]);
`;

/**
 * Path of the CSpell configuration that `init` creates.
 */
const CSPELL_CONFIG_PATH = '.config/cspell.yaml';

/**
 * Content of the CSpell configuration file: the shared configuration, plus a
 * project dictionary that collects the words of this project.
 */
const CSPELL_CONFIG = `$schema: https://raw.githubusercontent.com/streetsidesoftware/cspell/main/cspell.schema.json
version: '0.2'

import:
  - '@famiglio/cspell-config'

dictionaryDefinitions:
  - name: project-words
    path: './cspell/project-words.txt'
    addWords: true

dictionaries:
  - project-words

ignorePaths:
  - './cspell/**'
`;

/**
 * Other CSpell configuration files that CSpell finds. If one of them exists,
 * CSpell is already configured.
 */
const CSPELL_ALTERNATIVES: readonly string[] = [
  ...withScriptExtensions('cspell.config'),
  'cspell.config.json',
  'cspell.config.yaml',
  'cspell.config.yml',
  'cspell.json',
  'cspell.yaml',
  'cspell.yml',
  '.cspell.json',
  'cSpell.json',
  '.cSpell.json',
  ...withScriptExtensions('.config/cspell.config'),
  '.config/cspell.config.json',
  '.config/cspell.config.yaml',
  '.config/cspell.config.yml',
  '.config/cspell.json',
  '.config/cspell.yml',
  '.config/.cspell.json',
  '.config/cSpell.json',
  '.config/.cSpell.json',
];

/**
 * Other names of the Lefthook configuration file, which can be merged as
 * YAML.
 */
const LEFTHOOK_MERGE_INTO: readonly string[] = [
  'lefthook.yaml',
  '.lefthook.yml',
  '.lefthook.yaml',
  '.config/lefthook.yml',
  '.config/lefthook.yaml',
];

/**
 * Lefthook files in other formats, which cannot be merged as YAML.
 */
const LEFTHOOK_ALTERNATIVES: readonly string[] = [
  'lefthook',
  '.lefthook',
  '.config/lefthook',
].flatMap((base) => ['json', 'jsonc', 'toml'].map((ext) => `${base}.${ext}`));

/**
 * Builds the Lefthook configuration for the tools of the project: the tools
 * named after `init` and the ones that `package.json` already depends on.
 * @param options - The package manager, the named tools and `package.json`.
 * @returns The content of `lefthook.yml`.
 */
function generateLefthook(options: GenerateOptions): string {
  const { manager, toolNames, packageJson } = options;
  const dependencies = {
    ...(packageJson['dependencies'] as Record<string, unknown> | undefined),
    ...(packageJson['devDependencies'] as Record<string, unknown> | undefined),
  };
  const packages = {
    commitlint: '@commitlint/cli',
    cspell: 'cspell',
    eslint: 'eslint',
    prettier: 'prettier',
  } as const;
  const tools = new Set<keyof typeof packages>();
  for (const [tool, packageName] of Object.entries(packages) as [
    keyof typeof packages,
    string,
  ][]) {
    if (toolNames.has(tool) || Object.hasOwn(dependencies, packageName))
      tools.add(tool);
  }

  const lefthookOptions: LefthookOptions = { manager, tools };
  return buildLefthookConfig(lefthookOptions);
}

/**
 * The czg setup, shared by the `cz` and `czg` names.
 */
const czTool: Omit<Tool, 'name'> = {
  description: 'Interactive commit prompt',
  dependencies: ['@famiglio/cz-config', 'czg'],
  files: [
    {
      path: 'cz.config.mjs',
      source: { content: reExport('@famiglio/cz-config') },
      alternatives: [...withScriptExtensions('cz.config'), '.czrc'],
    },
  ],
};

/**
 * How to set up each tool.
 */
export const TOOLS: Readonly<Record<ToolName, Tool>> = {
  commitlint: {
    name: 'commitlint',
    description: 'Commit message rules',
    dependencies: [
      '@famiglio/commitlint-config',
      '@commitlint/cli',
      '@commitlint/config-conventional',
    ],
    files: [
      {
        path: 'commitlint.config.mjs',
        source: { content: reExport('@famiglio/commitlint-config') },
        alternatives: [
          ...withScriptExtensions('commitlint.config'),
          ...rcFiles('.commitlintrc'),
        ],
        packageJsonField: 'commitlint',
      },
    ],
  },
  cspell: {
    name: 'cspell',
    description: 'Spell checking',
    dependencies: ['@famiglio/cspell-config', 'cspell'],
    files: [
      // Written first: once the configuration exists, it would count as an
      // existing CSpell setup and the dictionary would be skipped.
      {
        path: '.config/cspell/project-words.txt',
        source: { content: '' },
        alternatives: [CSPELL_CONFIG_PATH, ...CSPELL_ALTERNATIVES],
        // The words belong to the project: keep them, even with --force.
        merge: (current) => current,
      },
      {
        path: CSPELL_CONFIG_PATH,
        source: { content: CSPELL_CONFIG },
        alternatives: CSPELL_ALTERNATIVES,
      },
      {
        path: 'package.json',
        source: {
          content: `${JSON.stringify({
            scripts: {
              'lint:spelling':
                'cspell --no-progress --no-summary --validate-directives --show-suggestions .',
            },
          })}\n`,
        },
        alternatives: [],
        merge: mergeJson,
      },
      // Checks the staged files before each commit, when the project already
      // uses Lefthook. `init lefthook` adds the same job by itself.
      {
        path: 'lefthook.yml',
        source: { generate: ({ manager }) => buildSpellingHook(manager) },
        mergeInto: LEFTHOOK_MERGE_INTO,
        alternatives: LEFTHOOK_ALTERNATIVES,
        merge: mergeLefthook,
        mergeOnly: true,
      },
    ],
  },
  cz: { name: 'cz', ...czTool },
  czg: { name: 'czg', ...czTool },
  editorconfig: {
    name: 'editorconfig',
    description: 'Editor settings',
    dependencies: ['@famiglio/editorconfig'],
    files: [
      {
        path: '.editorconfig',
        source: { copyFrom: '@famiglio/editorconfig/.editorconfig' },
        alternatives: [],
        merge: mergeEditorconfig,
      },
    ],
  },
  eslint: {
    name: 'eslint',
    description: 'Linting',
    dependencies: ['@famiglio/eslint-plugin', 'eslint', 'typescript'],
    files: [
      {
        path: 'eslint.config.mjs',
        source: { content: ESLINT_CONFIG },
        alternatives: withScriptExtensions('eslint.config'),
      },
    ],
  },
  lefthook: {
    name: 'lefthook',
    description: 'Git hooks',
    dependencies: ['lefthook'],
    // pnpm runs no install scripts unless they are allowed, and the one of
    // lefthook installs its binary: without it, the install fails.
    pnpmSettings: { allowBuilds: { lefthook: true } },
    files: [
      {
        path: 'lefthook.yml',
        source: { generate: generateLefthook },
        mergeInto: LEFTHOOK_MERGE_INTO,
        alternatives: LEFTHOOK_ALTERNATIVES,
        merge: mergeLefthook,
      },
      {
        path: 'package.json',
        source: {
          content: '{ "scripts": { "prepare": "lefthook install" } }\n',
        },
        alternatives: [],
        merge: mergeJson,
      },
    ],
    afterInstall: ['lefthook', 'install'],
  },
  prettier: {
    name: 'prettier',
    description: 'Formatting',
    dependencies: ['@famiglio/prettier-config', 'prettier'],
    // pnpm does not hoist the plugins, so Prettier would not find them.
    pnpmSettings: {
      publicHoistPattern: ['*prettier-plugin-*', '@prettier/plugin-*'],
    },
    files: [
      {
        path: 'prettier.config.mjs',
        source: { content: reExport('@famiglio/prettier-config') },
        alternatives: [
          ...withScriptExtensions('prettier.config'),
          ...rcFiles('.prettierrc'),
        ],
        packageJsonField: 'prettier',
      },
      {
        path: '.prettierignore',
        source: {
          exportFrom: {
            module: '@famiglio/prettier-config/prettierignore',
            name: 'prettierIgnoreFile',
          },
        },
        alternatives: [],
        merge: createLinesMerge('# @famiglio/prettier-config'),
      },
    ],
  },
  vscode: {
    name: 'vscode',
    description: 'VS Code settings and extensions',
    dependencies: ['@famiglio/vscode-config'],
    files: [
      {
        path: '.vscode/settings.json',
        source: { copyFrom: '@famiglio/vscode-config/settings.json' },
        alternatives: [],
        merge: mergeJson,
      },
      {
        path: '.vscode/extensions.json',
        source: { copyFrom: '@famiglio/vscode-config/extensions.json' },
        alternatives: [],
        merge: mergeJson,
      },
    ],
  },
};

/**
 * Checks whether a string is the name of a tool.
 * @param name - The string to check.
 * @returns `true` if `name` is one of {@link TOOL_NAMES}.
 */
export function isToolName(name: string): name is ToolName {
  return (TOOL_NAMES as readonly string[]).includes(name);
}
