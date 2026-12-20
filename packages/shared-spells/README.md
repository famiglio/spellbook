# @famiglio/shared-spells

Shared building blocks for the spellbook configurations: ignore glob patterns, import groups, Conventional Commit types and workspace package discovery.

The other spellbook packages use these spells, so ESLint, CSpell and Commitlint all ignore the same files and see the same workspace. You can use them in your own tool configurations too.

## Install

```sh
pnpm add @famiglio/shared-spells
```

## Usage

Import from the package root, or from a subpath to load only one module:

```ts
import { ignores, imports } from '@famiglio/shared-spells';
import { COMMIT_TYPES } from '@famiglio/shared-spells/commit-types';
```

| Subpath                             | Contents                                          |
| ----------------------------------- | ------------------------------------------------- |
| `/ignores`                          | Ignore glob patterns.                             |
| `/imports`                          | Import group patterns.                            |
| `/commit-types`                     | Conventional Commit types.                        |
| `/discover-workspace-scopes`        | Workspace package discovery.                      |
| `/get-workspace-scopes-description` | Commit scope descriptions.                        |
| `/workspace-scopes`                 | Commit scopes computed for the current workspace. |

`commit-types` and `workspace-scopes` are not re-exported from the package root. Import them from their subpaths.

## Ignores

Glob patterns for files that linters and formatters should skip, grouped by ecosystem:

| Key          | Contents                                                                                        |
| ------------ | ----------------------------------------------------------------------------------------------- |
| `core`       | Build junk, generated changelogs and temporary caches.                                          |
| `node`       | Node.js, JavaScript and TypeScript build outputs and caches.                                    |
| `lockFiles`  | npm, pnpm, Yarn and Bun lock files.                                                             |
| `rust`       | Rust build outputs and `Cargo.lock`.                                                            |
| `go`         | Go build outputs, vendor folders and dependency files.                                          |
| `python`     | Python caches, bytecode and virtual environments.                                               |
| `aiAgents`   | AI coding agent configurations, instruction files and the `skills-lock.json` of the skills CLI. |
| `toolchains` | IDE folders, toolchains and system dotfiles.                                                    |
| `windows`    | Windows and WSL metadata files.                                                                 |
| `misc`       | Other project artifacts and template files.                                                     |
| `all`        | Every pattern above.                                                                            |

```ts
import { defineConfig, globalIgnores } from 'eslint/config';
import { ignores } from '@famiglio/shared-spells';

export default defineConfig([globalIgnores([...ignores.all])]);
```

Generic folder names that are also common names of source folders, such as `build`, `out` and `env`, are not in the list, so `src/env/index.ts` is still linted, formatted and spell-checked. List your real outputs in `.gitignore`: ESLint, CSpell and Prettier read it too.

Each group is also exported on its own (`core`, `node`, ...) and as an uppercase alias (`CORE_IGNORE_PATHS`, `ALL_IGNORE_PATHS`, ...). `ignorePaths` is a mutable `string[]` copy of `all`.

## Imports

Package name and path patterns for sorting imports into groups, such as `builtinModules`, `uiFrameworks`, `testing`, `thirdParty`, `monorepo`, `styles` and `relative`. Use `separator` (also exported as `newline` and `nl`) to put a blank line between groups. `@famiglio/eslint-plugin` turns these groups into `eslint-plugin-simple-import-sort` rules.

```ts
import { imports } from '@famiglio/shared-spells';

const groups = [imports.builtinModules, imports.thirdParty, imports.relative];
```

## Commit types

```ts
import {
  COMMIT_TYPES,
  COMMIT_TYPE_DEFINITIONS,
} from '@famiglio/shared-spells/commit-types';

COMMIT_TYPES;
// => ['feat', 'fix', 'docs', 'style', 'refactor', 'perf', 'test', 'chore', 'ci', 'build', 'revert']
```

`COMMIT_TYPE_DEFINITIONS` adds a title, a description and an emoji to each type, for commit prompts.

## Workspace discovery

These functions ask the workspace package manager (pnpm, Yarn, npm or Bun) for the packages it contains. The package manager is detected from the `packageManager` field of `package.json` or from the lock files. Results are cached, and the functions return empty results instead of throwing.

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

`detectPackageManager(cwd)` returns the detected package manager and the folder where it was found, for example `{ manager: 'pnpm', root: '/repo' }`, or `undefined` when none is found. It does not cache its result.

`getWorkspaceScopesDescription(scopes)` returns the descriptions of several scopes at once.

The `workspace-scopes` subpath computes the commit scopes when it is imported: `scopesArray` lists `release` and the workspace package names, `scopesEnum` maps each scope to its description, and `hasWorkspaceScopes` says whether any workspace package was found. `createWorkspaceScopes({ cwd, extraScopes })` computes the same three values for another folder, with extra scopes after `release`. `@famiglio/commitlint-config` and `@famiglio/cz-config` use them.

## License

[MIT](./LICENSE)
