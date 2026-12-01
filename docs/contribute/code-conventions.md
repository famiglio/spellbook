# Code Conventions

This guide describes the code rules of the spellbook monorepo. Most rules are enforced automatically: the repository lints, formats and spell-checks itself with `@famiglio/eslint-plugin`, `@famiglio/prettier-config` and `@famiglio/cspell-config`, the same packages that it publishes.

The rules also follow the [JSR publishing rules](https://jsr.io/docs/publishing-packages), so that every package can be published to [jsr.io](https://jsr.io) as well as to npm. See [JSR Compatibility](#jsr-compatibility).

## Language and Modules

- Write source code in **TypeScript**. The `tsconfig` presets of `@famiglio/typescript-config` turn on `strict`, `noUncheckedIndexedAccess` and `exactOptionalPropertyTypes`.
- Every package is a pure ECMAScript module (`"type": "module"`). Do not use CommonJS: no `require` and `module.exports`, and in TypeScript no `export =` and `import foo = require('foo')`. JSR cannot publish CommonJS modules.
- The packages use `module: NodeNext`. Relative imports must include the `.js` extension, also in `.ts` files:

  ```ts
  import { configJavascript } from './javascript.js';
  ```

  JSR prefers `.ts` extensions, but it accepts `.js` extensions that point to `.ts` files in a package that has a `package.json`. Keep `.js`. Every relative import must resolve to a file that exists.

- Import Node.js built-in modules with the `node:` prefix, for example `node:fs` and `node:path`.
- Import packages with bare specifiers (`eslint`, `@famiglio/shared-spells`) declared in `package.json`. Do not use URL imports (`https://...`), or `npm:` and `jsr:` specifiers in the source code.
- Give every exported value an explicit type: a return type for each function, a type for each class property, and a type annotation for each constant. The build uses `isolatedDeclarations`, which needs it, and JSR calls code without these types "slow types":

  ```ts
  export const scopes: readonly string[] = ['release'];
  ```

  The [JSR Compatibility](#jsr-compatibility) section lists the other rules for exported code.

- Use `import type` for imports that are only types (`verbatimModuleSyntax`).
- Do not use TypeScript-only runtime syntax such as `enum` and `namespace` (`erasableSyntaxOnly`). Use `as const` objects and arrays instead.
- With `exactOptionalPropertyTypes`, leave out an optional property instead of setting it to `undefined`.

## JSDoc

Every file starts with a `@file` comment that says what the file contains:

```ts
/**
 * @file Shared ignore glob patterns for linters and formatters.
 */
```

Document every exported function, constant, type and interface, and every member of an exported interface. Start with a description. For functions, describe each parameter with `@param name - description` and the return value with `@returns`. Do not repeat the types in the tags: TypeScript already has them.

```ts
/**
 * Returns the description of a commit scope.
 *
 * @param scope - Package name or special scope such as `release`.
 * @returns Text shown next to the scope in the commit prompt.
 */
export function getScopeDescription(scope: string): string {
  // ...
}
```

Add `@example` when the use of a function is not obvious. Use `{@link name}` to refer to another export. Write scoped package names in backticks (`` `@famiglio/cz-config` ``): otherwise JSDoc reads `@famiglio` as a tag.

## JSR Compatibility

JSR generates the documentation and the types of a package from its source code. These rules apply to everything that a package exports through `exports` in `package.json`. Code that is not exported does not need them.

- **Explicit types.** Exported functions, classes and variables must have explicit types (see [Language and Modules](#language-and-modules)). The type of an exported value can only be inferred from a simple value: a number, string, boolean, `null`, `undefined` or BigInt literal, a regular expression, `Symbol()`, a simple array or object literal, or an expression with `as T`. Template strings are not inferred. For a complex expression, write a named type or use `as`.
- **No destructuring in exports.** Export each value on its own:

  ```ts
  // Wrong
  export const { name, version } = metadata;

  // Right
  export const name: string = metadata.name;
  export const version: string = metadata.version;
  ```

- **No augmentation.** Do not use `declare global`, `declare module` or `export as namespace`.
- **No expando properties.** Do not add properties to a function or an object after it is created. Declare them in its type, or use an object literal.
- **No private fields in inferred types.** An inferred type must not refer to a private field (`#field`) of a class.
- **File names** must work on Windows and on Unix. Do not use characters such as `*`, `:` and `?`, and do not have two files whose names differ only in case. `kebab-case` names follow both rules.
- **Entry points** listed in `exports` must exist and must be TypeScript files. JSR does not generate types or documentation for a JavaScript entry point.

`isolatedDeclarations` catches the missing types, but not the other rules. To check a package against all of them, run a dry run from its folder. It lists the files that JSR would publish and the problems that it finds, and publishes nothing:

```sh
pnpm dlx jsr publish --dry-run
```

## Formatting (Prettier)

The root [`prettier.config.ts`](../../prettier.config.ts) uses `@famiglio/prettier-config`:

| Option           | Value    |
| :--------------- | :------- |
| `printWidth`     | `80`     |
| `tabWidth`       | `2`      |
| `semi`           | `true`   |
| `singleQuote`    | `true`   |
| `trailingComma`  | `all`    |
| `arrowParens`    | `always` |
| `bracketSpacing` | `true`   |
| `endOfLine`      | `lf`     |

Prettier also formats `package.json` (sorted keys), shell scripts, TOML and XML files. The shared editor settings are in [`.editorconfig`](../../.editorconfig).

Do not format files by hand: run `pnpm fmt`, or let the pre-commit hook format the staged files.

## Linting (ESLint)

The root [`eslint.config.ts`](../../eslint.config.ts) uses the `recommended` configuration of `@famiglio/eslint-plugin`.

### JavaScript and TypeScript

- The recommended rules of `@eslint/js`, `typescript-eslint` and `eslint-plugin-unicorn`.
- **Unused variables** are errors. To keep an unused argument or variable on purpose, start its name with `_`.
- **File names** use `kebab-case`, for example `discover-workspace-scopes.ts`.
- **Imports and exports are sorted** with `eslint-plugin-simple-import-sort`. The import groups come from `@famiglio/shared-spells`: Node.js built-ins first, then frameworks and third-party packages, then monorepo packages, then assets, styles and relative imports. `pnpm lint:fix` sorts them for you.
- **JSDoc:** `eslint-plugin-jsdoc` checks the JSDoc comments. Functions, classes and methods without a JSDoc description are reported.
- **Dependencies:** `eslint-plugin-node-dependencies` checks that the dependencies support the Node.js versions in `engines`.
- These `unicorn` rules are turned off: `no-null`, `prevent-abbreviations`, `name-replacements`, `no-top-level-side-effects` and `no-asterisk-prefix-in-documentation-comments`.

### Other Files

- **JSON:** `@eslint/json` checks `.json`, `.json5` and `.jsonc` files. `tsconfig*.json` and `.vscode/*.json` files are parsed as JSONC, so they can contain comments.
- **Markdown:** `@eslint/markdown` checks `.md` files.
- **CSS:** `@eslint/css` checks `.css` files.
- **Shell:** `@eslint/shell` checks `.sh` and `.bash` files.
- **Prettier:** `eslint-plugin-prettier` reports formatting differences as ESLint errors.

## Spelling (CSpell)

`pnpm lint:spelling` checks every file with CSpell, in English, Spanish, Italian, French and German. The configuration is in [`.config/cspell.yaml`](../../.config/cspell.yaml). The pre-commit hook checks the staged files. Both show the suggested corrections of each unknown word, and both report an unknown `cspell:` directive, such as a misspelled `cspell:ignore`, which CSpell would otherwise skip silently.

If CSpell reports a word that is correct:

- For a word that only this repository uses, such as an internal name, add it to [`.config/cspell/project-words.txt`](../../.config/cspell/project-words.txt).
- For a word that every project needs, such as a tool or package name, add it to the word list in [`packages/cspell-config/src/words.ts`](../../packages/cspell-config/src/words.ts). Keep the list sorted and lowercase. The word is then known in every project that uses `@famiglio/cspell-config`.
- For a word that appears only once, add a `cspell:ignore` comment to that file:

  ```ts
  // cspell:ignore quux
  ```

Fix real misspellings. Do not add a word just to make the check pass.

## Dependencies

- Add a dependency to the package that uses it, not to the repository root, unless only the root configuration files use it.
- If more than one package uses a dependency, add its version to the `catalog` in [`pnpm-workspace.yaml`](../../pnpm-workspace.yaml) and refer to it with `catalog:`.
- Refer to other workspace packages with `workspace:*`.
- A dependency that the user's project must install, such as `eslint` for the ESLint plugin, is a peer dependency.

## Running the Checks

| Command                   | What it does                                                                    |
| :------------------------ | :------------------------------------------------------------------------------ |
| `pnpm lint`               | Runs every check: ESLint, type checks, formatting and spelling.                 |
| `pnpm lint:fix`           | Applies the automatic ESLint and Prettier fixes, and checks types and spelling. |
| `pnpm lint:workspace`     | Checks the code with ESLint.                                                    |
| `pnpm lint:workspace:fix` | Checks the code and applies the automatic fixes.                                |
| `pnpm lint:spelling`      | Checks spelling with CSpell.                                                    |
| `pnpm lint:types`         | Type-checks every package.                                                      |
| `pnpm fmt`                | Formats all files with Prettier.                                                |
| `pnpm fmt:check`          | Checks formatting and changes nothing.                                          |
