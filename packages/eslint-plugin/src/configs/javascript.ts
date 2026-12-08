/**
 * @file Comprehensive ESLint flat configuration for JavaScript, TypeScript, and
 * Node.js.
 */

import type { Linter } from 'eslint';
import { defineConfig, globalIgnores } from 'eslint/config';
import jsdoc from 'eslint-plugin-jsdoc';
import nodeDependencies from 'eslint-plugin-node-dependencies';
import prettierPlugin from 'eslint-plugin-prettier';
import prettierRecommended from 'eslint-plugin-prettier/recommended';
import simpleImportSort from 'eslint-plugin-simple-import-sort';
import unicorn from 'eslint-plugin-unicorn';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import js from '@eslint/js';
import { ignores, imports } from '@famiglio/shared-spells';

import { defineImports } from '../lib/define-imports.js';

/**
 * Core flat ESLint configuration for JavaScript and TypeScript codebases.
 * Includes unicorn, typescript-eslint, jsdoc, simple-import-sort, and node dependencies rules.
 */
export const configJavascript: Linter.Config[] = defineConfig([
  // Skip dependencies, build output and generated files, using the shared
  // list from @famiglio/shared-spells. An ignores-only object applies to the
  // whole project, wherever it sits in the array.
  globalIgnores([...ignores.all]),

  // Rules for every JavaScript and TypeScript file: the ESLint,
  // typescript-eslint and unicorn recommended sets, plus import sorting.
  {
    files: ['**/*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}'],
    plugins: {
      jsdoc,
      prettier: prettierPlugin,
      'simple-import-sort': simpleImportSort,
    },
    extends: [
      js.configs.recommended,
      ...tseslint.configs.recommended,
      unicorn.configs.recommended,
    ],
    rules: {
      'prettier/prettier': 'error',

      // The TypeScript version of the rule understands types; a leading
      // underscore marks a variable or argument as intentionally unused.
      'no-unused-vars': 'off',
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],

      // Sort imports into groups (built-ins, frameworks, third-party,
      // monorepo, relative…) with simple-import-sort instead of sort-imports.
      'sort-imports': 'off',
      'simple-import-sort/exports': 'error',
      'simple-import-sort/imports': [
        'error',
        {
          groups: defineImports(
            imports.dotenv,
            imports.sideEffects,
            imports.env,
            imports.builtinModules,
            imports.backendFrameworks,
            imports.backendMiddlewares,
            imports.uiFrameworks,
            imports.reactPackages,
            imports.fullstackFrameworks,
            imports.reactNativeExpo,
            imports.stateManagement,
            imports.dataFetching,
            imports.uiLibraries,
            imports.cssInJs,
            imports.icons,
            imports.testing,
            imports.thirdParty,
            imports.monorepo,
            imports.assets,
            imports.json,
            imports.styles,
            imports.relative,
          ),
        },
      ],

      // unicorn rules that are too strict here: `null` is allowed, short names
      // such as `props` and `e` are allowed, modules may run code when they
      // load, JSDoc keeps its `*` line prefix, and CLIs may call
      // `process.exit()`.
      'unicorn/no-null': 'off',
      'unicorn/prevent-abbreviations': 'off',
      'unicorn/name-replacements': 'off',
      'unicorn/no-top-level-side-effects': 'off',
      'unicorn/no-asterisk-prefix-in-documentation-comments': 'off',
      'no-process-exit': 'off',
      'unicorn/no-process-exit': 'off',
    },
  },

  // Rules for modules that are not React components: Node.js globals,
  // dependency version checks, JSDoc and kebab-case file names.
  {
    files: ['**/*.{ts,js,mts,mjs,cts,cjs}'],
    ignores: ['**/*.{tsx,jsx}'],
    extends: [
      nodeDependencies.configs['flat/recommended'],
      jsdoc.configs['flat/contents-typescript-flavor'],
      jsdoc.configs['flat/logical-typescript-flavor'],
    ],
    languageOptions: {
      globals: { ...globals.node },
    },
    rules: {
      'unicorn/filename-case': [
        'error',
        {
          case: 'kebabCase',
          ignore: ['__tests__'],
        },
      ],
      // Document every function, method and class declaration.
      'jsdoc/require-jsdoc': [
        'warn',
        {
          require: {
            FunctionDeclaration: true,
            MethodDefinition: true,
            ClassDeclaration: true,
          },
        },
      ],
      'jsdoc/require-description': 'warn',
      // Every module starts with a JSDoc block that has one @file tag.
      'jsdoc/require-file-overview': [
        'error',
        {
          tags: {
            file: {
              initialCommentsOnly: true,
              mustExist: true,
              preventDuplicates: true,
            },
          },
        },
      ],
    },
  },

  // CommonJS files may use `require()` and `module.exports`.
  {
    files: ['**/*.{cjs,cts}'],
    languageOptions: { globals: { ...globals.commonjs } },
    rules: {
      '@typescript-eslint/no-require-imports': 'off',
      'unicorn/prefer-module': 'off',
    },
  },

  // Keep this at the end: it reports Prettier differences as lint errors and
  // turns off every earlier rule that would fight with Prettier.
  prettierRecommended,
]);

export default configJavascript;
