/**
 * @file Compiles the fixture projects in `tests/fixtures` with every preset,
 * using TypeScript 6 and TypeScript 7.
 */

// cspell:ignore TSFILE

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import { afterAll, beforeAll, describe, it } from 'vitest';

import { createScratchFolder, PACKAGE_DIR, runNode, tscOf } from './helpers.js';

/**
 * Folder of the fixture projects.
 */
const FIXTURES_DIR = path.join(PACKAGE_DIR, 'tests', 'fixtures');

/**
 * Scratch folder: each case runs in its own copy of a fixture here.
 */
const TMP_DIR = path.join(PACKAGE_DIR, 'tests', '.tmp');

/**
 * TypeScript versions to test with.
 */
const COMPILERS = [
  { name: 'TypeScript 6', tsc: tscOf('typescript') },
  { name: 'TypeScript 7', tsc: tscOf('@typescript/native') },
] as const;

/**
 * One command of a case.
 */
interface Step {
  /**
   * Arguments for `tsc`, or for `node` when `node` is true.
   */
  readonly args: readonly string[];
  /**
   * Runs `node` instead of `tsc`.
   */
  readonly node?: boolean;
  /**
   * Whether the command must succeed.
   */
  readonly ok: boolean;
  /**
   * Pattern that the command output must match.
   */
  readonly output?: RegExp;
  /**
   * Pattern that the command output must not match.
   */
  readonly notOutput?: RegExp;
  /**
   * Files that must exist afterwards, relative to the project.
   */
  readonly writes?: readonly string[];
  /**
   * Files or folders that must not exist afterwards.
   */
  readonly absent?: readonly string[];
}

/**
 * A scenario run against a copy of a fixture.
 */
interface Case {
  /**
   * What the case shows.
   */
  readonly name: string;
  /**
   * Folder name in `tests/fixtures`.
   */
  readonly fixture: string;
  /**
   * Files to add or replace before running, relative to the project.
   */
  readonly files?: Readonly<Record<string, string>>;
  /**
   * Commands, run in order.
   */
  readonly steps: readonly Step[];
}

/**
 * A type error, for files that must or must not be checked.
 */
const TYPE_ERROR = "export const broken: number = 'not a number';\n";

/**
 * An exported function without a return type, which `isolatedDeclarations`
 * rejects.
 */
const MISSING_RETURN_TYPE =
  'export function triple(value: number) {\n  return value * 3;\n}\n';

/**
 * Output of a failed `isolatedDeclarations` check.
 */
const ISOLATED_DECLARATIONS_ERROR = /error TS90\d\d/;

/**
 * Output of a type error.
 */
const TYPE_ERROR_OUTPUT = /error TS2322/;

/**
 * A minimal stand-in for `@types/jest`, which is not installed here.
 */
const JEST_TYPES: Readonly<Record<string, string>> = {
  'node_modules/@types/jest/package.json':
    '{ "name": "@types/jest", "types": "index.d.ts" }\n',
  'node_modules/@types/jest/index.d.ts': [
    'declare function describe(name: string, run: () => void): void;',
    'declare function it(name: string, run: () => void): void;',
    'declare function expect(value: unknown): { toBeDefined(): void };',
    '',
  ].join('\n'),
};

/**
 * A minimal stand-in for `@playwright/test`, which is not installed here.
 */
const PLAYWRIGHT_TYPES: Readonly<Record<string, string>> = {
  'node_modules/@playwright/test/package.json':
    '{ "name": "@playwright/test", "types": "index.d.ts" }\n',
  'node_modules/@playwright/test/index.d.ts': [
    'export interface Page {',
    '  goto(url: string): Promise<unknown>;',
    '  evaluate<T>(run: () => T): Promise<T>;',
    '}',
    'export declare function test(',
    '  name: string,',
    '  run: (fixtures: { page: Page }) => Promise<void>,',
    '): void;',
    'export declare function expect(value: unknown): { toBe(expected: unknown): void };',
    '',
  ].join('\n'),
};

const CASES: readonly Case[] = [
  // Node.js library
  {
    name: 'type-checks src, and tests with Vitest imports',
    fixture: 'node-library',
    steps: [
      { args: ['-p', 'tsconfig.json'], ok: true, absent: ['dist'] },
      { args: ['-p', 'tests'], ok: true, absent: ['dist', 'tests/dist'] },
    ],
  },
  {
    name: 'builds JavaScript, declarations and maps',
    fixture: 'node-library',
    steps: [
      {
        args: ['-p', 'tsconfig.build.json'],
        ok: true,
        writes: [
          'dist/index.js',
          'dist/index.js.map',
          'dist/index.d.ts',
          'dist/index.d.ts.map',
        ],
        absent: ['dist/tests'],
      },
    ],
  },
  {
    name: 'only the tests project reports errors in tests',
    fixture: 'node-library',
    files: { 'tests/broken.test.ts': TYPE_ERROR },
    steps: [
      { args: ['-p', 'tests'], ok: false, output: TYPE_ERROR_OUTPUT },
      { args: ['-p', 'tsconfig.json'], ok: true },
      { args: ['-p', 'tsconfig.build.json'], ok: true },
    ],
  },
  {
    name: 'build requires explicit types on exports, check does not',
    fixture: 'node-library',
    files: { 'src/triple.ts': MISSING_RETURN_TYPE },
    steps: [
      { args: ['-p', 'tsconfig.json'], ok: true },
      {
        args: ['-p', 'tsconfig.build.json'],
        ok: false,
        output: ISOLATED_DECLARATIONS_ERROR,
      },
    ],
  },

  // Bundled Node.js library
  {
    name: 'checks src for the bundler without writing files',
    fixture: 'node-library-bundled',
    steps: [
      { args: ['-p', 'tsconfig.build.json'], ok: true, absent: ['dist'] },
    ],
  },
  {
    name: 'requires explicit types on exports',
    fixture: 'node-library-bundled',
    files: { 'src/triple.ts': MISSING_RETURN_TYPE },
    steps: [
      {
        args: ['-p', 'tsconfig.build.json'],
        ok: false,
        output: ISOLATED_DECLARATIONS_ERROR,
      },
    ],
  },

  // Node.js and Express apps
  ...['node-app', 'express'].flatMap((fixture): Case[] => [
    {
      name: 'the tests project reports errors in tests',
      fixture,
      files: { 'tests/broken.test.ts': TYPE_ERROR },
      steps: [
        { args: ['-p', 'tsconfig.json'], ok: true },
        { args: ['-p', 'tests'], ok: false, output: TYPE_ERROR_OUTPUT },
      ],
    },
    {
      name: 'builds JavaScript and source maps without declarations',
      fixture,
      steps: [
        {
          args: ['-p', 'tsconfig.build.json'],
          ok: true,
          writes: ['dist/index.js', 'dist/index.js.map'],
          absent: ['dist/index.d.ts'],
        },
        { node: true, args: ['dist/index.js'], ok: true, output: /^42$/m },
      ],
    },
    {
      name: 'type-checking does not reset the incremental build',
      fixture,
      steps: [
        { args: ['-p', 'tsconfig.build.json'], ok: true },
        { args: ['-p', 'tsconfig.json'], ok: true },
        {
          args: ['-p', 'tsconfig.build.json', '--listEmittedFiles'],
          ok: true,
          notOutput: /TSFILE/,
        },
      ],
    },
  ]),

  {
    name: 'tests use Vitest globals',
    fixture: 'node-app',
    steps: [{ args: ['-p', 'tests'], ok: true }],
  },
  {
    name: 'Vitest globals do not leak into src',
    fixture: 'node-app',
    files: { 'src/leak.ts': 'export const leaked: unknown = describe;\n' },
    steps: [
      {
        args: ['-p', 'tsconfig.json'],
        ok: false,
        output: /Cannot find name 'describe'/,
      },
      { args: ['-p', 'tests'], ok: true },
    ],
  },
  {
    name: 'Playwright tests get DOM types for page.evaluate',
    fixture: 'express',
    files: PLAYWRIGHT_TYPES,
    steps: [
      { args: ['-p', 'e2e'], ok: true },
      { args: ['-p', 'tsconfig.json'], ok: true },
    ],
  },
  {
    name: 'the app itself still has no DOM types',
    fixture: 'express',
    files: {
      ...PLAYWRIGHT_TYPES,
      'src/title.ts': 'export const title: string = document.title;\n',
    },
    steps: [
      { args: ['-p', 'tsconfig.json'], ok: false, output: /TS2584/ },
      { args: ['-p', 'e2e'], ok: true },
    ],
  },

  // Node.js running TypeScript directly
  {
    name: 'type-checks imports with a .ts extension',
    fixture: 'node-native',
    steps: [{ args: ['-p', 'tsconfig.json'], ok: true, absent: ['dist'] }],
  },
  {
    name: 'Node.js runs the source without a build',
    fixture: 'node-native',
    steps: [{ node: true, args: ['src/index.ts'], ok: true, output: /^42$/m }],
  },
  {
    name: 'builds JavaScript with .ts imports rewritten to .js',
    fixture: 'node-native',
    steps: [
      { args: ['-p', 'tsconfig.build.json'], ok: true },
      { node: true, args: ['dist/index.js'], ok: true, output: /^42$/m },
    ],
  },
  {
    name: 'node:test tests type-check and run without a build',
    fixture: 'node-native',
    steps: [
      { args: ['-p', 'tests'], ok: true },
      {
        node: true,
        args: ['--test', 'tests/double.test.ts'],
        ok: true,
        output: /pass 1/,
      },
    ],
  },
  {
    name: 'reports syntax that Node.js cannot strip',
    fixture: 'node-native',
    files: { 'src/color.ts': 'export enum Color {\n  Red,\n}\n' },
    steps: [{ args: ['-p', 'tsconfig.json'], ok: false, output: /TS1294/ }],
  },

  // React library
  {
    name: 'type-checks JSX',
    fixture: 'react-library',
    steps: [{ args: ['-p', 'tsconfig.json'], ok: true, absent: ['dist'] }],
  },
  {
    name: 'builds JavaScript and declarations from JSX',
    fixture: 'react-library',
    steps: [
      {
        args: ['-p', 'tsconfig.build.json'],
        ok: true,
        writes: ['dist/index.js', 'dist/index.d.ts', 'dist/index.d.ts.map'],
      },
    ],
  },

  {
    name: 'Jest tests type-check with JSX and Jest globals',
    fixture: 'react-library',
    files: JEST_TYPES,
    steps: [
      { args: ['-p', 'tests'], ok: true },
      { args: ['-p', 'tsconfig.json'], ok: true },
    ],
  },
  {
    name: 'Jest tests need the Jest types',
    fixture: 'react-library',
    steps: [{ args: ['-p', 'tests'], ok: false, output: /TS2688[\s\S]*jest/ }],
  },

  // React app with Vite
  {
    name: 'tsc -b checks the app and the Vite config',
    fixture: 'react-app',
    steps: [{ args: ['-b'], ok: true, absent: ['dist'] }],
  },
  {
    name: 'the Vite config has no DOM types',
    fixture: 'react-app',
    files: { 'vite.config.ts': 'export default { title: document.title };\n' },
    steps: [{ args: ['-b'], ok: false, output: /vite\.config\.ts.*TS2584/ }],
  },
  {
    name: 'Vitest tests get the DOM types and .tsx imports of the app',
    fixture: 'react-app',
    steps: [{ args: ['-p', 'tests'], ok: true }],
  },
  {
    name: 'reports errors in the app',
    fixture: 'react-app',
    files: { 'src/broken.ts': TYPE_ERROR },
    steps: [{ args: ['-b'], ok: false, output: TYPE_ERROR_OUTPUT }],
  },

  // Next.js
  {
    name: 'type-checks pages and JavaScript files',
    fixture: 'nextjs',
    steps: [{ args: ['-p', 'tsconfig.json'], ok: true }],
  },
  {
    name: 'resolves @/* to src and allows dot access on CSS Modules',
    fixture: 'nextjs',
    files: {
      'src/styles.d.ts':
        'declare const styles: Readonly<Record<string, string>>;\nexport default styles;\n',
      'src/page-class.ts':
        "import styles from '@/styles';\n\nexport const pageClass: string | undefined = styles.page;\n",
    },
    steps: [{ args: ['-p', 'tsconfig.json'], ok: true }],
  },
  {
    name: 'checks .mts files and the route types of next dev',
    fixture: 'nextjs',
    files: {
      'lib/broken.mts': TYPE_ERROR,
      '.next/dev/types/routes.ts': TYPE_ERROR,
    },
    steps: [
      {
        args: ['-p', 'tsconfig.json'],
        ok: false,
        output: /broken\.mts[\s\S]*routes\.ts|routes\.ts[\s\S]*broken\.mts/,
      },
    ],
  },

  {
    name: 'leaves tests and e2e to their own projects',
    fixture: 'nextjs',
    files: {
      'tests/broken.test.ts': TYPE_ERROR,
      'e2e/broken.spec.ts': TYPE_ERROR,
    },
    steps: [{ args: ['-p', 'tsconfig.json'], ok: true }],
  },

  // Astro
  {
    name: 'type-checks scripts with DOM types',
    fixture: 'astro',
    steps: [{ args: ['-p', 'tsconfig.json'], ok: true }],
  },
  {
    name: 'reports errors anywhere in the project',
    fixture: 'astro',
    files: { 'src/content/broken.ts': TYPE_ERROR },
    steps: [
      { args: ['-p', 'tsconfig.json'], ok: false, output: TYPE_ERROR_OUTPUT },
    ],
  },

  {
    name: 'leaves tests and e2e to their own projects',
    fixture: 'astro',
    files: {
      'tests/broken.test.ts': TYPE_ERROR,
      'e2e/broken.spec.ts': TYPE_ERROR,
    },
    steps: [{ args: ['-p', 'tsconfig.json'], ok: true }],
  },

  // SvelteKit
  {
    name: 'keeps the files and paths of .svelte-kit/tsconfig.json',
    fixture: 'sveltekit',
    files: { 'scripts/outside.ts': TYPE_ERROR },
    steps: [{ args: ['-p', 'tsconfig.json'], ok: true }],
  },
  {
    name: 'type-checks JavaScript files',
    fixture: 'sveltekit',
    files: {
      'src/routes/broken.js':
        "/** @type {number} */\nexport const broken = 'not a number';\n",
    },
    steps: [
      { args: ['-p', 'tsconfig.json'], ok: false, output: TYPE_ERROR_OUTPUT },
    ],
  },

  // Cloudflare Workers
  {
    name: 'type-checks a Worker with the generated types',
    fixture: 'cloudflare-workers',
    steps: [{ args: ['-p', 'tsconfig.json'], ok: true }],
  },
  {
    name: 'has no Node.js or DOM types',
    fixture: 'cloudflare-workers',
    files: {
      'src/globals.ts':
        'export const a: unknown = process.env;\nexport const b: unknown = document;\n',
    },
    steps: [
      {
        args: ['-p', 'tsconfig.json'],
        ok: false,
        output: /Cannot find name 'process'[\s\S]*Cannot find name 'document'/,
      },
    ],
  },
];

beforeAll(() => {
  createScratchFolder(TMP_DIR);
});

afterAll(() => {
  rmSync(TMP_DIR, { recursive: true, force: true });
});

describe.each(COMPILERS)('presets with $name', ({ name, tsc }) => {
  it.concurrent.for(CASES.map((testCase, index) => ({ ...testCase, index })))(
    '$fixture: $name',
    { timeout: 120_000 },
    async ({ fixture, files = {}, steps, index }, { expect }) => {
      const project = path.join(
        TMP_DIR,
        name.replaceAll(' ', '-'),
        String(index),
      );
      cpSync(path.join(FIXTURES_DIR, fixture), project, { recursive: true });
      for (const [file, content] of Object.entries(files)) {
        const target = path.join(project, file);
        mkdirSync(path.dirname(target), { recursive: true });
        // A test: a fixed name inside its temporary folder.
        // nosec: AIK_ts_generic_path_traversal
        writeFileSync(target, content);
      }

      for (const step of steps) {
        const script = step.node === true ? [] : [tsc];
        const result = await runNode([...script, ...step.args], project);
        const label = `${step.node === true ? 'node' : 'tsc'} ${step.args.join(' ')}`;

        expect(result.ok, `${label}\n${result.output}`).toBe(step.ok);
        if (step.output !== undefined) {
          expect(result.output, label).toMatch(step.output);
        }
        if (step.notOutput !== undefined) {
          expect(result.output, label).not.toMatch(step.notOutput);
        }
        const writes = step.writes ?? [];
        for (const file of writes) {
          const exists = existsSync(path.join(project, file));
          expect(exists, `${label}: ${file}`).toBe(true);
        }
        const absent = step.absent ?? [];
        for (const file of absent) {
          const exists = existsSync(path.join(project, file));
          expect(exists, `${label}: ${file}`).toBe(false);
        }
      }
    },
  );
});
