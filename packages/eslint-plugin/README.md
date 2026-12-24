# @famiglio/eslint-plugin

<!-- cspell:ignore dbaeumer -->

A shareable ESLint plugin that ships opinionated flat configurations for JavaScript, TypeScript, JSON, Markdown, CSS, shell scripts and Next.js.

## Install

```sh
pnpm add -D @famiglio/eslint-plugin eslint prettier typescript@6
```

Peer dependencies: `eslint` 10.4 or later, `prettier` 3.7 or later, and `typescript` (`>=4.8.4 <6.1.0`). Every configuration runs Prettier through `eslint-plugin-prettier`, so `prettier` is needed even if you never run it on its own. To write the configuration in TypeScript (`eslint.config.ts`), also install `jiti`.

### TypeScript 7

`typescript-eslint` does not support TypeScript 7 yet, and ESLint stops with an error when `typescript` is version 7. Without a version, `pnpm add typescript` installs 7, so keep the `@6`. To compile with TypeScript 7 in the same project, install both: ESLint uses `typescript`, and `tsc` is TypeScript 7.

```sh
pnpm add -D typescript@npm:@typescript/typescript6 @typescript/native@npm:typescript@7
```

## Usage

Create `eslint.config.ts` (or `eslint.config.mjs`) in the project root:

```ts
/**
 * @file ESLint configuration of the project.
 */

import { defineConfig } from 'eslint/config';
import famiglio from '@famiglio/eslint-plugin';

export default defineConfig([famiglio.configs.recommended]);
```

The package also has this file ready, with an ignore for the Famiglio standards. To copy it:

```sh
cp -n node_modules/@famiglio/eslint-plugin/assets/eslint.config.mjs eslint.config.mjs
```

For a Next.js application, use `nextjs` instead of `recommended`:

```ts
/**
 * @file ESLint configuration of the project.
 */

import { defineConfig } from 'eslint/config';
import famiglio from '@famiglio/eslint-plugin';

export default defineConfig([famiglio.configs.nextjs]);
```

Each configuration can also be imported on its own:

```ts
import recommended from '@famiglio/eslint-plugin/configs/recommended';
import nextjs from '@famiglio/eslint-plugin/configs/nextjs';
import javascript from '@famiglio/eslint-plugin/configs/javascript';
import json from '@famiglio/eslint-plugin/configs/json';
import packageJson from '@famiglio/eslint-plugin/configs/package-json';
import markdown from '@famiglio/eslint-plugin/configs/markdown';
import css from '@famiglio/eslint-plugin/configs/css';
import shellBash from '@famiglio/eslint-plugin/configs/shell-bash';
import ignores from '@famiglio/eslint-plugin/configs/ignores';
import prettier from '@famiglio/eslint-plugin/configs/prettier';
```

## VS Code

Install the [ESLint](https://marketplace.visualstudio.com/items?itemName=dbaeumer.vscode-eslint) extension (`dbaeumer.vscode-eslint`). To recommend it to everyone who opens the project, add it to `.vscode/extensions.json`:

```json
{
  "recommendations": ["dbaeumer.vscode-eslint"]
}
```

Then add these settings to `.vscode/settings.json`:

<!-- prettier-ignore -->
```jsonc
{
  // ESLint
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": "explicit"
  },
  "eslint.validate": [
    "javascript",
    "javascriptreact",
    "typescript",
    "typescriptreact",
    "json",
    "jsonc",
    "markdown",
    "css",
    "shellscript"
  ],
  "eslint.workingDirectories": [{ "mode": "auto" }]
}
```

- `source.fixAll.eslint` applies the automatic fixes when you save a file with a key or command. `explicit` leaves auto-save alone.
- `eslint.validate` turns on ESLint for JSON, Markdown, CSS and shell files too, because the configurations lint them. By default the extension checks only JavaScript and TypeScript.
- `eslint.workingDirectories` with `auto` finds the right `eslint.config.*` for each package in a monorepo.

## Configurations

| Name           | Files                           | Description                                                                                                        |
| -------------- | ------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `recommended`  | All supported files             | Combines ignores, JavaScript/TypeScript, JSON, `package.json`, Markdown, CSS, shell, and Prettier.                 |
| `nextjs`       | All supported files             | Everything in `recommended`, plus React, React Hooks and Next.js Core Web Vitals rules.                            |
| `javascript`   | `*.{js,jsx,mjs,cjs,ts,tsx,...}` | ESLint, `typescript-eslint`, `unicorn`, `jsdoc` and `simple-import-sort` rules.                                    |
| `json`         | `*.json`, `*.jsonc`, `*.json5`  | `@eslint/json` rules. `tsconfig*.json`, `.vscode/*.json` and Dev Container files are parsed as JSON with comments. |
| `package-json` | `**/package.json`               | `eslint-plugin-node-dependencies` checks for valid semver, duplicate dependencies and engine ranges.               |
| `markdown`     | `*.md`                          | `@eslint/markdown` rules.                                                                                          |
| `css`          | `*.css`                         | `@eslint/css` rules.                                                                                               |
| `shell-bash`   | `*.sh`, `*.bash`                | `@eslint/shell` rules.                                                                                             |
| `ignores`      | Global ignores                  | Includes `.gitignore` from `process.cwd()` (when present) and the shared ignore list.                              |
| `prettier`     | Formatting                      | Runs `eslint-plugin-prettier/recommended` last to disable conflicting rules and enforce Prettier.                  |

Use either `recommended` or `nextjs`, not both: `nextjs` already includes everything in `recommended`.

### Read `.gitignore` from another folder

`ignores`, which `recommended` and `nextjs` include, reads `.gitignore` from the folder where ESLint starts. When ESLint can start somewhere else, such as in a package of a monorepo or from an editor, add the `.gitignore` next to your configuration with `includeIgnoreFile` from ESLint:

```js
/**
 * @file ESLint configuration of the project.
 */

import path from 'node:path';

import { defineConfig, includeIgnoreFile } from 'eslint/config';
import famiglio from '@famiglio/eslint-plugin';

export default defineConfig([
  includeIgnoreFile(path.join(import.meta.dirname, '.gitignore'), {
    gitignoreResolution: true,
    name: 'project/gitignore',
  }),
  famiglio.configs.recommended,
]);
```

`gitignoreResolution: true` reads the patterns relative to the `.gitignore`, as Git does. To add nested `.gitignore` files, pass an array of paths.

### What `recommended` enforces

- **JavaScript and TypeScript:** `@eslint/js`, `typescript-eslint` and `eslint-plugin-unicorn` recommended rules. Unused variables and arguments are allowed when they start with `_`.
- **Imports:** sorted and grouped with `eslint-plugin-simple-import-sort`, using the import groups from [`@famiglio/shared-spells`](https://github.com/famiglio/spellbook/tree/main/packages/shared-spells): built-in modules, frameworks, third-party packages, monorepo packages, then assets, styles and relative imports.
- **File comment:** every `.js`, `.mjs`, `.cjs`, `.ts`, `.mts` and `.cts` file must start with a `/** @file … */` comment that says what the file is for. A missing one is an **error**, also in `eslint.config.*`. `.jsx` and `.tsx` files do not need it.
- **JSDoc:** `eslint-plugin-jsdoc` TypeScript-flavored rules. Functions, methods and classes must have a JSDoc comment with a description (reported as warnings).
- **File names:** kebab-case (`__tests__` is allowed). The `nextjs` config also allows dynamic route segments such as `[slug].ts`.
- **Dependencies:** `eslint-plugin-node-dependencies` checks `package.json` for valid semver ranges, duplicate dependencies and supported Node.js engines alongside strict `@eslint/json` rules.
- **Formatting:** `eslint-plugin-prettier` runs Prettier as a rule and turns off the rules that conflict with it. It is applied once at the end. It skips shell scripts, which Prettier can read only with a plugin: to check their format, run `prettier --check` with a configuration that has one, such as [`@famiglio/prettier-config`](https://github.com/famiglio/spellbook/tree/main/packages/prettier-config).
- **Ignores:** `.gitignore` in the current working directory (when present) plus the shared ignore list are skipped. The list has only files that tools generate or download, such as build outputs, caches, lock files and `.agents/skills/`. Files that people write are checked, also `AGENTS.md`, `.changeset/*.md` and `.vscode/settings.json`. See [every group of the list](https://github.com/famiglio/spellbook/tree/main/packages/shared-spells#ignores).

## License

[MIT](./LICENSE)
