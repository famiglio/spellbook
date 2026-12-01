/**
 * @file ESLint flat configuration for Next.js applications (React, React Hooks
 * and Next.js Core Web Vitals rules).
 */

import type { Linter } from 'eslint';
import { defineConfig, globalIgnores } from 'eslint/config';
import prettierRecommended from 'eslint-plugin-prettier/recommended';
import globals from 'globals';
import eslintReact from '@eslint-react/eslint-plugin';
import vuoto from '@famiglio/eslint-plugin-vuoto';
import { ignores } from '@famiglio/shared-spells';
import nextPlugin from '@next/eslint-plugin-next';

import css from './css.js';
import js from './javascript.js';
import json from './json.js';
import markdown from './markdown.js';
import shellBash from './shell-bash.js';

/**
 * Next.js flat ESLint configuration.
 * Combines the same configs as `recommended` (JavaScript/TypeScript, JSON,
 * Markdown, CSS, Shell) with `@eslint-react` (React and Hooks rules) and
 * `@next/next` Core Web Vitals rules. Use it instead of `recommended`.
 */
export const nextjs: Linter.Config[] = defineConfig([
  // Skip dependencies, build output and generated files, using the shared
  // list from @famiglio/shared-spells. An ignores-only object applies to the
  // whole project, wherever it sits in the array.
  globalIgnores([...ignores.all]),

  // One config per language. Each one also brings the ignores, vuoto and
  // Prettier so that it works on its own; ESLint merges the repeats.
  js,
  json,
  markdown,
  css,
  shellBash,

  // Next.js rules, including the Core Web Vitals ones, for every script.
  // Code may run in the browser or on the server, so both sets of globals
  // are defined.
  {
    files: ['**/*.{js,jsx,mjs,ts,tsx,mts}'],
    extends: [nextPlugin.configs['core-web-vitals']],
    languageOptions: {
      globals: { ...globals.browser, ...globals.node },
    },
  },
  // React and Hooks rules for JavaScript files.
  {
    files: ['**/*.{js,jsx,mjs}'],
    extends: [eslintReact.configs.recommended],
  },
  // The same React and Hooks rules, tuned for TypeScript: rules that the
  // type checker already covers are turned off.
  {
    files: ['**/*.{ts,tsx,mts}'],
    extends: [eslintReact.configs['recommended-typescript']],
  },

  // Next.js names files after their routes, so file names may break the
  // kebab-case rule of the JavaScript config.
  {
    files: ['**/*.{ts,js,mts,mjs}'],
    rules: {
      // Allow dynamic route segments such as `[slug].ts` or `[...params].ts`.
      'unicorn/filename-case': [
        'error',
        {
          case: 'kebabCase',
          ignore: ['__tests__', String.raw`^\[.+\]\.`],
        },
      ],
    },
  },

  // Report invisible and irregular Unicode whitespace, such as zero-width
  // spaces, non-breaking spaces and byte order marks.
  vuoto.configs.recommended,

  // Keep this at the end: it reports Prettier differences as lint errors and
  // turns off every earlier rule that would fight with Prettier.
  prettierRecommended,
]);

export default nextjs;
