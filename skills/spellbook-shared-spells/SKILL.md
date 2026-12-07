---
name: spellbook-shared-spells
description: Use @famiglio/shared-spells, the shared building blocks of the spellbook configs, in custom tool configurations. Covers the ignore glob patterns, the import groups, the Conventional Commit types, and workspace package discovery (listWorkspacePackages, discoverWorkspaceScopes, detectPackageManager). Use when the user wants the spellbook ignores, import groups, commit types or workspace scopes in their own config or script.
---

# spellbook Shared Spells

This skill uses **`@famiglio/shared-spells`**, the building blocks that the other spellbook packages share, so ESLint, Prettier, CSpell and Commitlint ignore the same files and see the same workspace.

Install it only when a project file imports it directly. The other spellbook packages already depend on it, and pnpm does not expose dependencies of dependencies:

```sh
pnpm add -D @famiglio/shared-spells
```

## 1. Subpaths

Import from the package root, or from a subpath to load only one module:

| Subpath                             | Contents                                          |
| ----------------------------------- | ------------------------------------------------- |
| `/ignores`                          | Ignore glob patterns.                             |
| `/imports`                          | Import group patterns.                            |
| `/commit-types`                     | Conventional Commit types.                        |
| `/discover-workspace-scopes`        | Workspace package discovery.                      |
| `/get-workspace-scopes-description` | Commit scope descriptions.                        |
| `/workspace-scopes`                 | Commit scopes computed for the current workspace. |

`commit-types` and `workspace-scopes` are not exported from the package root: import them from their subpaths.

## 2. Ignores

| Key          | Contents                                                     |
| ------------ | ------------------------------------------------------------ |
| `core`       | Build junk, generated changelogs and temporary caches.       |
| `node`       | Node.js, JavaScript and TypeScript build outputs and caches. |
| `lockFiles`  | npm, pnpm, Yarn and Bun lock files.                          |
| `rust`       | Rust build outputs and `Cargo.lock`.                         |
| `go`         | Go build outputs, vendor folders and dependency files.       |
| `python`     | Python caches, bytecode and virtual environments.            |
| `aiAgents`   | AI coding agent folders and instruction files.               |
| `toolchains` | IDE folders, toolchains and system dotfiles.                 |
| `windows`    | Windows and WSL metadata files.                              |
| `misc`       | Other project artifacts and template files.                  |
| `all`        | Every pattern above.                                         |

```ts
import { defineConfig, globalIgnores } from 'eslint/config';
import { ignores } from '@famiglio/shared-spells';

export default defineConfig([globalIgnores([...ignores.all])]);
```

Each group is also exported on its own (`core`, `node`, ...) and as an uppercase alias (`CORE_IGNORE_PATHS`, `ALL_IGNORE_PATHS`, ...). `ignorePaths` is a mutable `string[]` copy of `all`.

`aiAgents` includes `.agents/`, `.claude/`, `AGENTS.md`, `CLAUDE.md` and `skills-lock.json` (written by the skills CLI), so the spellbook linters skip agent skills and instruction files.

## 3. Import Groups

Patterns for sorting imports into groups, such as `builtinModules`, `uiFrameworks`, `testing`, `thirdParty`, `monorepo`, `styles` and `relative`. `separator` (also `newline` and `nl`) puts a blank line between groups. `@famiglio/eslint-plugin` turns them into `eslint-plugin-simple-import-sort` rules.

```ts
import { imports } from '@famiglio/shared-spells';

const groups = [imports.builtinModules, imports.thirdParty, imports.relative];
```

## 4. Commit Types

```ts
import {
  COMMIT_TYPES,
  COMMIT_TYPE_DEFINITIONS,
} from '@famiglio/shared-spells/commit-types';
```

`COMMIT_TYPES` lists `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `chore`, `ci`, `build` and `revert`. `COMMIT_TYPE_DEFINITIONS` adds a title, a description and an emoji to each type.

## 5. Workspace Discovery

These functions ask the package manager (pnpm, Yarn, npm or Bun) for the workspace packages. The package manager is detected from the `packageManager` field of `package.json` or from the lock files. Results are cached, and the functions return empty results instead of throwing.

```ts
import {
  discoverWorkspaceScopes,
  getScopeDescription,
  listWorkspacePackages,
} from '@famiglio/shared-spells';

listWorkspacePackages();
// => [{ name: '@acme/ui', dir: '/repo/packages/ui', isRoot: false }, ...]

discoverWorkspaceScopes();
// => ['@acme']

getScopeDescription('@acme/ui');
// => the `description` field of packages/ui/package.json
```

All three accept an options object with `cwd` (where to start looking) and `packageManager` (to skip detection).

- `detectPackageManager(cwd)` returns `{ manager, root }`, for example `{ manager: 'pnpm', root: '/repo' }`, or `undefined`. It does not cache.
- `getWorkspaceScopesDescription(scopes)` returns the descriptions of several scopes.
- The `workspace-scopes` subpath computes the scopes when it is imported: `scopesArray` lists `release` and the workspace package names, and `scopesEnum` maps each scope to its description. `@famiglio/commitlint-config` uses them.
