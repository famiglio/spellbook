# @famiglio/eslint-plugin

<!-- cspell:ignore dbaeumer -->

A shareable ESLint plugin that ships opinionated flat configurations for JavaScript, TypeScript, JSON, Markdown, CSS, shell scripts and Next.js.

## Install

```sh
pnpm add -D @famiglio/eslint-plugin eslint typescript
```

Peer dependencies: `eslint` 10 and `typescript` (`>=4.8.4 <6.1.0`). To write the configuration in TypeScript (`eslint.config.ts`), also install `jiti`.

## Usage

Create `eslint.config.ts` (or `eslint.config.mjs`) in the project root:

```ts
import { defineConfig } from 'eslint/config';
import famiglio from '@famiglio/eslint-plugin';

export default defineConfig([famiglio.configs.recommended]);
```

For a Next.js application, use `nextjs` instead of `recommended`:

```ts
import { defineConfig } from 'eslint/config';
import famiglio from '@famiglio/eslint-plugin';

export default defineConfig([famiglio.configs.nextjs]);
```

Each configuration can also be imported on its own:

```ts
import recommended from '@famiglio/eslint-plugin/configs/recommended';
import nextjs from '@famiglio/eslint-plugin/configs/nextjs';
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

| Name          | Files                          | Description                                                                                   |
| ------------- | ------------------------------ | --------------------------------------------------------------------------------------------- |
| `recommended` | All supported files            | Combines the JavaScript/TypeScript, JSON, Markdown, CSS and shell configs, then Prettier.     |
| `nextjs`      | All supported files            | Everything in `recommended`, plus React, React Hooks and Next.js Core Web Vitals rules.       |
| `json`        | `*.json`, `*.jsonc`, `*.json5` | `@eslint/json` rules. `tsconfig*.json` and `.vscode/*.json` are parsed as JSON with comments. |
| `markdown`    | `*.md`                         | `@eslint/markdown` rules.                                                                     |
| `css`         | `*.css`                        | `@eslint/css` rules.                                                                          |
| `shell-bash`  | `*.sh`, `*.bash`               | `@eslint/shell` rules.                                                                        |

Use either `recommended` or `nextjs`, not both: `nextjs` already includes everything in `recommended`.

### What `recommended` enforces

- **JavaScript and TypeScript:** `@eslint/js`, `typescript-eslint` and `eslint-plugin-unicorn` recommended rules. Unused variables and arguments are allowed when they start with `_`.
- **Imports:** sorted and grouped with `eslint-plugin-simple-import-sort`, using the import groups from [`@famiglio/shared-spells`](https://github.com/famiglio/spellbook/tree/main/packages/shared-spells): built-in modules, frameworks, third-party packages, monorepo packages, then assets, styles and relative imports.
- **JSDoc:** `eslint-plugin-jsdoc` TypeScript-flavored rules. Functions, methods and classes must have a JSDoc comment with a description (reported as warnings).
- **File names:** kebab-case (`__tests__` is allowed). The `nextjs` config also allows dynamic route segments such as `[slug].ts`.
- **Dependencies:** `eslint-plugin-node-dependencies` checks the `package.json` dependencies against the supported Node.js versions.
- **Formatting:** `eslint-plugin-prettier` runs Prettier as a rule and turns off the rules that conflict with it. It is applied last.
- **Ignores:** build outputs, caches, lock files and tool folders from the shared ignore list are skipped.

## License

This project is open-source software licensed under the [MIT License](https://github.com/famiglio/spellbook/blob/main/LICENSE).

- **Author & Creator**: [Davide Di Criscito](https://github.com/dcdavidev)
- **Copyright**: © 2026 Davide Di Criscito and contributors.

For full license details and permissions, see the [LICENSE](https://github.com/famiglio/spellbook/blob/main/LICENSE) file.
