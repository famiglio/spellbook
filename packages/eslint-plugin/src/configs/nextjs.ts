/**
 * @file ESLint flat configuration for Next.js applications (React, React Hooks
 * and Next.js Core Web Vitals rules).
 */

import type { Linter } from 'eslint';
import { defineConfig } from 'eslint/config';

import { baseBlocks } from './blocks/base-blocks.js';
import { nextjsBlock } from './blocks/nextjs.js';
import ignores from './ignores.js';
import prettier from './prettier.js';

/**
 * Next.js flat ESLint configuration.
 * Combines the same rules as `recommended` (JavaScript/TypeScript, JSON,
 * `package.json`, Markdown, CSS, Shell) with `@eslint-react` (React and Hooks
 * rules) and `@next/next` Core Web Vitals rules. Use it instead of
 * `recommended`.
 */
export const nextjs: Linter.Config[] = defineConfig([
  ignores,
  baseBlocks,
  nextjsBlock,
  prettier,
]);

export default nextjs;
