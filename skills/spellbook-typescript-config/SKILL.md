---
name: spellbook-typescript-config
description: Set up tsconfig.json with the @famiglio/typescript-config presets for Node.js libraries and apps, Express, React libraries and apps with Vite, Next.js, Astro, SvelteKit and Cloudflare Workers. Covers choosing a preset, the strict options of base.json, the build/ presets for tsconfig.build.json, the check/ presets for tsconfig.json and the test/ presets for Vitest, Jest, node:test and Playwright, monorepo packages, and the VS Code TypeScript version. Use when the user works on tsconfig*.json in a project that uses the spellbook configs.
---

# spellbook TypeScript

This skill sets up TypeScript with the presets of **`@famiglio/typescript-config`**. `sbx init` does not set them up: follow this skill.

## 1. Install

```sh
pnpm add -D @famiglio/typescript-config typescript
```

The presets use `${configDir}` and a list in `extends`, so they need TypeScript 5.5 or later (5.7 for `build/node-native.json`). Paths in the presets resolve from the folder of the project `tsconfig.json`, not from the package.

## 2. Choose a Preset

Each project type has a `check/` preset for `tsconfig.json` and, when `tsc` builds it, a `build/` preset for `tsconfig.build.json`.

| Project type                          | `tsconfig.json`                 | `tsconfig.build.json`             |
| ------------------------------------- | ------------------------------- | --------------------------------- |
| Node.js library                       | `check/node-library.json`       | `build/node-library.json`         |
| Node.js library built by tsdown, tsup | `check/node-library.json`       | `build/node-library-bundled.json` |
| Node.js app                           | `check/node-app.json`           | `build/node-app.json`             |
| Express app                           | `check/express.json`            | `build/express.json`              |
| Node.js app that runs `.ts` files     | `check/node-native.json`        | `build/node-native.json`          |
| React library                         | `check/react-library.json`      | `build/react-library.json`        |
| React app built by Vite               | See below                       | None: Vite builds it.             |
| Next.js app                           | `check/nextjs.json`             | None: Next.js builds it.          |
| Astro site                            | `check/astro.json`              | None: Astro builds it.            |
| SvelteKit app                         | See below                       | None: Vite builds it.             |
| Cloudflare Worker                     | `check/cloudflare-workers.json` | None: Wrangler builds it.         |

- `check/` presets type-check `src`, `scripts` and `*.config.ts` without emitting files. `check/nextjs.json` and `check/astro.json` cover every file except `tests` and `e2e`. Tests have their own project (section 3).
- `build/node-library.json` and `build/react-library.json` compile `src` to `dist` with declarations, declaration maps and source maps. `build/node-app.json` emits JavaScript and source maps only. The `express.json` presets only extend the `node-app.json` presets; install `@types/express` next to `@types/node`.
- `build/node-library-bundled.json` writes nothing: it checks that exports have the explicit types tsdown or tsup need. Set the bundler's `tsconfig` option to `tsconfig.build.json`.
- `check/node-native.json` allows imports with a `.ts` extension, so `node src/index.ts` runs the source. `build/node-native.json` rewrites those imports to `.js` when it compiles.
- `base.json` holds the shared strict settings. Every preset extends it.
- Do not extend files in `presets/layers/`: they are internal.

Add only what the project needs after `extends`, for example `compilerOptions.paths` or more `include` entries.

**Vite**: use three files. `tsconfig.json` holds only `"files": []` and `references` to `./tsconfig.app.json` and `./tsconfig.node.json`. `tsconfig.app.json` extends `check/react-app.json` and adds `"types": ["vite/client"]`. `tsconfig.node.json` extends `check/vite-node.json`, which covers `*.config.ts` and `scripts` with Node.js types only. Type-check with `tsc -b`.

**SvelteKit**: list the generated config first: `"extends": ["./.svelte-kit/tsconfig.json", "@famiglio/typescript-config/check/sveltekit.json"]`. The preset keeps SvelteKit's file list. Use `svelte-check` for `.svelte` files, and `astro check` for `.astro` files.

**Cloudflare Workers**: run `wrangler types` to write `worker-configuration.d.ts`, which the preset includes. The preset has no DOM or Node.js types; with the `nodejs_compat` flag, add `"types": ["node"]`.

## 3. Tests

Tests get their own project: `tests/tsconfig.json` (or `e2e/tsconfig.json` for Playwright). List the project's `check/` preset first, then one `test/` preset:

```json
{
  "extends": [
    "@famiglio/typescript-config/check/node-library.json",
    "@famiglio/typescript-config/test/vitest.json"
  ]
}
```

| Test runner                         | Preset                     |
| ----------------------------------- | -------------------------- |
| Vitest, importing from `vitest`     | `test/vitest.json`         |
| Vitest with `globals: true`         | `test/vitest-globals.json` |
| Jest                                | `test/jest.json`           |
| Node.js test runner (`node --test`) | `test/node-test.json`      |
| Playwright                          | `test/playwright.json`     |

- Never use a `test/` preset alone: it has no strict settings, because it must not undo the `check/` preset listed before it.
- A `test/` preset that sets `types` replaces the project's list. Re-add types such as `vite/client` in the tests `tsconfig.json`.
- For DOM tests (jsdom, happy-dom, browser mode), start from a `check/` preset with DOM types, such as `check/react-app.json`.
- Add every project to the type-check script: `tsc -p tsconfig.json && tsc -p tests`.

## 4. Building and Checking a Library

Use `build/node-library.json` to build, `check/node-library.json` to type-check the source, scripts and config files, and a tests project for the tests. For a React library or a Node.js app, use its pair from the table.

`tsconfig.build.json`:

```json
{
  "extends": "@famiglio/typescript-config/build/node-library.json"
}
```

`tsconfig.json`:

```json
{
  "extends": "@famiglio/typescript-config/check/node-library.json"
}
```

`tests/tsconfig.json`:

```json
{
  "extends": [
    "@famiglio/typescript-config/check/node-library.json",
    "@famiglio/typescript-config/test/vitest.json"
  ]
}
```

`package.json`:

```json
{
  "scripts": {
    "build": "tsc -p tsconfig.build.json",
    "lint:types": "tsc -p tsconfig.json && tsc -p tests"
  }
}
```

Editors use the nearest `tsconfig.json`, so source files get the project settings and test files get the test settings. In a monorepo, give each package its own set of files.

## 5. What `base.json` Enables

- `target` and `lib` set to `ES2024`, with `NodeNext` modules and module resolution.
- `strict`, plus `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noImplicitOverride`, `noImplicitReturns`, `noPropertyAccessFromIndexSignature` and `noFallthroughCasesInSwitch`.
- `isolatedModules`, `isolatedDeclarations`, `verbatimModuleSyntax` and `erasableSyntaxOnly`.
- `resolveJsonModule`, `esModuleInterop` and `skipLibCheck`.

When you write code in a project that uses these presets:

- **Relative imports need the `.js` extension** with `NodeNext`, also in `.ts` files: `import { run } from './run.js'`. With the `node-native` presets, use `.ts` instead.
- **Import types with `import type`** (`verbatimModuleSyntax`).
- **Exported values need explicit types** (`isolatedDeclarations`), for example a return type on exported functions. Only the library `build/` presets, including `build/node-library-bundled.json`, keep this on; the other presets turn it off.
- **Indexed access can be `undefined`** (`noUncheckedIndexedAccess`): check `array[0]` before you use it.
- **Read record keys with brackets** (`noPropertyAccessFromIndexSignature`): `process.env['PORT']`, not `process.env.PORT`.
- **Every code path of a function that returns a value must return** (`noImplicitReturns`).
- **Optional properties cannot be set to `undefined`** unless their type says so (`exactOptionalPropertyTypes`).
- **No `enum`, `namespace` or parameter properties** (`erasableSyntaxOnly`): use union types and plain objects.

## 6. VS Code

VS Code includes TypeScript support. To use the TypeScript version of the project, the one `tsc` uses, add to `.vscode/settings.json`:

<!-- prettier-ignore -->
```jsonc
{
  // TypeScript
  "js/ts.tsdk.path": "node_modules/typescript/lib",
  "js/ts.tsdk.promptToUseWorkspaceVersion": true
}
```

VS Code then asks whether to use the workspace version: choose **Allow**. The `next` plugin of `check/nextjs.json` works only with the workspace version.

## Troubleshooting

| Message                                                                         | Fix                                                                       |
| ------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| `Relative import paths need explicit file extensions`                           | Add `.js` to the relative import.                                         |
| `… with --isolatedDeclarations`                                                 | Add the type to the exported value, or type-check with a `check/` preset. |
| `This syntax is not allowed when 'erasableSyntaxOnly' is enabled`               | Replace the `enum` or the parameter property.                             |
| `Property '…' comes from an index signature, so it must be accessed with ['…']` | Use brackets: `obj['key']`.                                               |
| `${configDir}` is not resolved                                                  | Upgrade TypeScript to 5.5 or later.                                       |
