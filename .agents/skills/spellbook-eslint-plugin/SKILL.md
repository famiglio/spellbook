---
name: spellbook-eslint-plugin
description: Configure, extend and troubleshoot ESLint flat configs with @famiglio/eslint-plugin. Covers the recommended and nextjs configurations, the json, markdown, css and shell-bash configurations, rule overrides, import sorting, JSDoc and file name rules, and the VS Code ESLint settings. Use when the user works on eslint.config.* in a project that uses the spellbook configs.
---

# spellbook ESLint

This skill configures ESLint with **`@famiglio/eslint-plugin`**, which ships flat configurations for JavaScript, TypeScript, JSON, Markdown, CSS, shell scripts and Next.js.

To set up the whole suite, use the `spellbook-setup` skill (`sbx init eslint`).

## 1. Install

```sh
pnpm add -D @famiglio/eslint-plugin eslint typescript
```

Peer dependencies: `eslint` 10 and `typescript` (`>=4.8.4 <6.1.0`). To write the configuration in TypeScript (`eslint.config.ts`), also install `jiti`.

## 2. Configurations

| Name          | Files                          | Description                                                                                   |
| ------------- | ------------------------------ | --------------------------------------------------------------------------------------------- |
| `recommended` | All supported files            | Combines the JavaScript/TypeScript, JSON, Markdown, CSS and shell configs, then Prettier.     |
| `nextjs`      | All supported files            | Everything in `recommended`, plus React, React Hooks and Next.js Core Web Vitals rules.       |
| `json`        | `*.json`, `*.jsonc`, `*.json5` | `@eslint/json` rules. `tsconfig*.json` and `.vscode/*.json` are parsed as JSON with comments. |
| `markdown`    | `*.md`                         | `@eslint/markdown` rules.                                                                     |
| `css`         | `*.css`                        | `@eslint/css` rules.                                                                          |
| `shell-bash`  | `*.sh`, `*.bash`               | `@eslint/shell` rules.                                                                        |

Use either `recommended` or `nextjs`, not both: `nextjs` already includes everything in `recommended`. Use `json`, `markdown`, `css` and `shell-bash` on their own only when the project does not want `recommended`.

Each configuration is an array of flat config objects, available as `famiglio.configs.<name>`. `recommended` and `nextjs` can also be imported from a subpath:

```ts
import recommended from '@famiglio/eslint-plugin/configs/recommended';
import nextjs from '@famiglio/eslint-plugin/configs/nextjs';
```

## 3. Recipes

### Any JavaScript or TypeScript project

```ts
// eslint.config.ts (or eslint.config.mjs)
import { defineConfig } from 'eslint/config';
import famiglio from '@famiglio/eslint-plugin';

export default defineConfig([famiglio.configs.recommended]);
```

### Next.js application

```ts
import { defineConfig } from 'eslint/config';
import famiglio from '@famiglio/eslint-plugin';

export default defineConfig([famiglio.configs.nextjs]);
```

### Overriding rules and adding ignores

Put the overrides after the configuration, so they win:

```ts
import { defineConfig, globalIgnores } from 'eslint/config';
import famiglio from '@famiglio/eslint-plugin';

export default defineConfig([
  famiglio.configs.recommended,
  globalIgnores(['generated/**']),
  {
    files: ['scripts/**/*.ts'],
    rules: {
      'jsdoc/require-jsdoc': 'off',
    },
  },
]);
```

### Monorepo

Put one `eslint.config.*` in the workspace root. Add one in a package only when that package needs other configurations, for example a Next.js application in `apps/web` that uses `nextjs`.

## 4. What `recommended` Enforces

- **JavaScript and TypeScript:** `@eslint/js`, `typescript-eslint` and `eslint-plugin-unicorn` recommended rules. Unused variables and arguments are allowed when they start with `_`.
- **Imports:** sorted and grouped with `eslint-plugin-simple-import-sort`, using the import groups of `@famiglio/shared-spells`: built-in modules, frameworks, third-party packages, monorepo packages, then assets, styles and relative imports. Run `eslint --fix` to sort them.
- **JSDoc:** `eslint-plugin-jsdoc` TypeScript-flavored rules. Functions, methods and classes must have a JSDoc comment with a description (reported as warnings).
- **File names:** kebab-case (`__tests__` is allowed). `nextjs` also allows dynamic route segments such as `[slug].ts`.
- **Dependencies:** `eslint-plugin-node-dependencies` checks the `package.json` dependencies against the supported Node.js versions.
- **Formatting:** `eslint-plugin-prettier` runs Prettier as a rule and turns off the rules that conflict with it. It is applied last.
- **Ignores:** build outputs, caches, lock files and tool folders from the shared ignore list are skipped.

When you write code in a project that uses this configuration, follow these rules: kebab-case file names, a JSDoc comment on each function, method and class, and `_` for unused arguments.

## 5. Commands

- Check: `pnpm exec eslint --no-warn-ignored .`
- Fix: `pnpm exec eslint --no-warn-ignored --fix .`

`--no-warn-ignored` keeps ESLint quiet about ignored files passed on the command line, for example by a Git hook.

## 6. VS Code

Recommend `dbaeumer.vscode-eslint` in `.vscode/extensions.json`, and add to `.vscode/settings.json`:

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

`eslint.validate` turns on ESLint for JSON, Markdown, CSS and shell files, which the configurations lint. `eslint.workingDirectories` with `auto` finds the right `eslint.config.*` for each package of a monorepo. The `spellbook-vscode-config` skill sets all of this up.

## Troubleshooting

| Problem                                | Fix                                                                                  |
| -------------------------------------- | ------------------------------------------------------------------------------------ |
| `eslint.config.ts` fails to load       | Install `jiti`, or rename the file to `eslint.config.mjs`.                           |
| Prettier errors reported by ESLint     | Run `eslint --fix`, or `prettier --write`. Both use the same Prettier configuration. |
| A `typescript` peer dependency warning | Install a `typescript` version in the range `>=4.8.4 <6.1.0`.                        |

<!-- cspell:ignore dbaeumer -->
