/**
 * @file Internal ESLint flat config block for Next.js, React, React Hooks, and
 * route naming rules (without global ignores or Prettier).
 */

import type { Linter } from 'eslint';
import { defineConfig } from 'eslint/config';
import globals from 'globals';
import eslintReact from '@eslint-react/eslint-plugin';
import nextPlugin from '@next/eslint-plugin-next';

/**
 * Next.js, React, and route naming rules without global ignores or Prettier.
 */
export const nextjsBlock: Linter.Config[] = defineConfig([
  // Next.js rules, including the Core Web Vitals ones, for every script.
  // Code may run in the browser or on the server, so both sets of globals
  // are defined.
  {
    name: 'famiglio/nextjs',
    files: ['**/*.{js,jsx,mjs,ts,tsx,mts}'],
    extends: [nextPlugin.configs['core-web-vitals']],
    languageOptions: {
      globals: { ...globals.browser, ...globals.node },
    },
  },
  // React and Hooks rules for JavaScript files.
  {
    name: 'famiglio/nextjs/react-js',
    files: ['**/*.{js,jsx,mjs}'],
    extends: [eslintReact.configs.recommended],
  },
  // The same React and Hooks rules, tuned for TypeScript: rules that the
  // type checker already covers are turned off.
  {
    name: 'famiglio/nextjs/react-ts',
    files: ['**/*.{ts,tsx,mts}'],
    extends: [eslintReact.configs['recommended-typescript']],
  },

  // Next.js names files after their routes, so file names may break the
  // kebab-case rule of the JavaScript config.
  {
    name: 'famiglio/nextjs/routes',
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
]);
