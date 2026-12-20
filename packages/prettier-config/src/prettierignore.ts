/**
 * @file Glob patterns of the files that Prettier should not format: the
 * shared spellbook ignores combined with the Prettier-specific ignores.
 */

import { ignores } from '@famiglio/shared-spells/ignores';

/**
 * Patterns that Prettier must skip, next to the shared ignores.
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
 * Patterns of the shared ignores that Prettier does not skip: people read and
 * edit the instructions of AI agents, so they are formatted as other Markdown.
 */
const formattedPatterns: ReadonlySet<string> = new Set([
  '**/AGENTS.md',
  '**/CLAUDE.md',
  '**/GEMINI.md',
]);

/**
 * The titles of the groups of patterns in the `.prettierignore` file, in order.
 */
const groups: readonly (readonly [
  title: string,
  patterns: readonly string[],
])[] = [
  ['Legal files, changelogs, and generated files', ignores.core],
  ['Node.js dependencies, build outputs, and caches', ignores.node],
  ['Lock files', ignores.lockFiles],
  ['Rust', ignores.rust],
  ['Go', ignores.go],
  ['Python', ignores.python],
  ['AI coding agents', ignores.aiAgents],
  ['Version control, editors, and tools', ignores.toolchains],
  ['Windows and WSL', ignores.windows],
  ['Templates and other files', ignores.misc],
  ['Other shared patterns', ignores.all],
  ['Prettier', prettierOnlyIgnores],
];

/**
 * The groups without the patterns that Prettier formats or that an earlier
 * group has, and without the groups that are then empty.
 */
const sections = groups
  .map(([title, patterns], index) => {
    const earlier = new Set(groups.slice(0, index).flatMap(([, list]) => list));
    return {
      patterns: patterns.filter(
        (pattern) => !earlier.has(pattern) && !formattedPatterns.has(pattern),
      ),
      title,
    };
  })
  .filter(({ patterns }) => patterns.length > 0);

/**
 * Every glob pattern for Prettier: the shared spellbook ignores and
 * {@link prettierOnlyIgnores} without duplicates and without the instructions
 * of AI agents, such as `AGENTS.md`, followed by {@link prettierExceptions}.
 */
export const prettierIgnore: readonly string[] = [
  ...sections.flatMap(({ patterns }) => patterns),
  ...prettierExceptions,
];

/**
 * The content of a `.prettierignore` file that lists {@link prettierIgnore},
 * one pattern per line, with a comment above each group. The package ships it
 * as `assets/.prettierignore`, which the build writes.
 *
 * @example
 * ```ts
 * import { writeFileSync } from 'node:fs';
 * import { prettierIgnoreFile } from '@famiglio/prettier-config/prettierignore';
 *
 * writeFileSync('.prettierignore', prettierIgnoreFile);
 * ```
 */
export const prettierIgnoreFile: string = [
  ...sections,
  {
    patterns: prettierExceptions,
    title: 'Exceptions (keep last, so that they override the patterns above)',
  },
]
  .map(({ patterns, title }) => `# ${title}\n${patterns.join('\n')}\n`)
  .join('\n');

export default prettierIgnore;
