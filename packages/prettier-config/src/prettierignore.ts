/**
 * @file Glob patterns of the files that Prettier should not format: the
 * shared spellbook ignores combined with the Prettier-specific ignores.
 */

import { ignores } from '@famiglio/shared-spells/ignores';

/**
 * Patterns that Prettier must skip, from the spellbook `.prettierignore`.
 *
 * They are written in the same `**` form as the shared ignores, so that a
 * pattern that is also in `@famiglio/shared-spells` is listed only once.
 */
export const prettierOnlyIgnores = [
  // Build outputs and TypeScript artifacts
  '**/dist/**',
  '**/build/**',
  '**/coverage/**',
  '**/*.tsbuildinfo',
  '**/*.d.ts',
  '**/*.map',
  '**/*.min.*',

  // Package manager and monorepo caches
  '**/node_modules/**',
  '**/.turbo/**',
  '**/.nx/**',
  '**/.pnpm-store/**',
  '**/.eslintcache',
  '**/.cspell/**',
  '**/pnpm-lock.yaml',
  '**/package-lock.json',
  '**/yarn.lock',
  '**/bun.lock',
  '**/bun.lockb',

  // AI agents and LLM instructions
  '**/.agents/**',
  '**/.claude/**',
  '**/.cursor/**',
  '**/.gemini/**',
  '**/.windsurf/**',
  '**/.aider*',
  '**/AGENTS.md',
  '**/CLAUDE.md',

  // Generated docs and legal files
  '**/*LICENSE*',
  '**/CHANGELOG.md',

  // OS files and logs
  '**/*.log',
  '**/.DS_Store',
  '**/Thumbs.db',
  '**/*:Zone.Identifier*',
] as const;

/**
 * Negated patterns (`!pattern`) for files that the shared ignores skip but
 * that Prettier can format, so that Prettier formats them again.
 *
 * A negated pattern re-includes the files matched by an earlier pattern, so
 * these must come after every other pattern.
 */
export const prettierExceptions = [
  // Editor settings and extension recommendations (JSON with comments)
  '!**/.vscode/**',
  // Prettier configuration files such as `.prettierrc` and `.prettierrc.json`
  '!**/.prettier*',
  // EditorConfig files, formatted by the INI parser of `prettier-plugin-ini`
  '!**/.editorconfig',
  // Handlebars templates, formatted by the Prettier Glimmer parser
  '!**/*.hbs',
] as const;

/**
 * Every glob pattern for Prettier: the shared spellbook ignores and
 * {@link prettierOnlyIgnores} without duplicates, followed by
 * {@link prettierExceptions}.
 */
export const prettierIgnore: readonly string[] = [
  ...new Set<string>([...ignores.all, ...prettierOnlyIgnores]),
  ...prettierExceptions,
];

/**
 * The content of a `.prettierignore` file that lists {@link prettierIgnore},
 * one pattern per line.
 *
 * @example
 * ```ts
 * import { writeFileSync } from 'node:fs';
 * import { prettierIgnoreFile } from '@famiglio/prettier-config/prettierignore';
 *
 * writeFileSync('.prettierignore', prettierIgnoreFile);
 * ```
 */
export const prettierIgnoreFile: string = `${prettierIgnore.join('\n')}\n`;

export default prettierIgnore;
