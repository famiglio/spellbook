# @famiglio/typescript-config

Shareable `tsconfig.json` presets for Node.js libraries and apps, React libraries and apps, Next.js, Astro, SvelteKit and Cloudflare Workers.

## Install

```sh
pnpm add -D @famiglio/typescript-config typescript
```

Every preset extends `base.json`, which turns on `erasableSyntaxOnly`, so they need TypeScript 5.8 or later. The package declares `typescript` as an optional peer, so a project on `@typescript/native` alone gets no warning. The presets work with TypeScript 7, but `typescript-eslint` does not: if you also use [`@famiglio/eslint-plugin`](https://github.com/famiglio/spellbook/tree/main/packages/eslint-plugin#typescript-7), install `typescript@6`.

## Usage

A project uses up to three kinds of preset:

- A `check/` preset for your `tsconfig.json`. It type-checks your source, scripts and config files, and does not emit files.
- A `build/` preset for your `tsconfig.build.json`, when `tsc` builds the project. It compiles `src` to `dist`.
- A `test/` preset for `tests/tsconfig.json`, listed after the `check/` preset. It type-checks your tests with the types of your test runner. See [Tests](#tests).

`tsconfig.json`:

```json
{
  "extends": "@famiglio/typescript-config/check/node-library.json"
}
```

`tsconfig.build.json`:

```json
{
  "extends": "@famiglio/typescript-config/build/node-library.json"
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

The package also has these three files ready. To copy them:

```sh
mkdir -p tests
cp -n node_modules/@famiglio/typescript-config/assets/tsconfig.json tsconfig.json
cp -n node_modules/@famiglio/typescript-config/assets/tsconfig.build.json tsconfig.build.json
cp -n node_modules/@famiglio/typescript-config/assets/tests/tsconfig.json tests/tsconfig.json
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

Paths in the presets use `${configDir}`, so they resolve from the folder of your `tsconfig.json`, not from this package.

## Presets

| Project type                          | `tsconfig.json`                 | `tsconfig.build.json`             |
| ------------------------------------- | ------------------------------- | --------------------------------- |
| Node.js library                       | `check/node-library.json`       | `build/node-library.json`         |
| Node.js library built by tsdown, tsup | `check/node-library.json`       | `build/node-library-bundled.json` |
| Node.js app                           | `check/node-app.json`           | `build/node-app.json`             |
| Express app                           | `check/express.json`            | `build/express.json`              |
| Node.js app that runs `.ts` files     | `check/node-native.json`        | `build/node-native.json`          |
| React library                         | `check/react-library.json`      | `build/react-library.json`        |
| React app built by Vite               | See [Vite](#vite)               | None: Vite builds it.             |
| Next.js app                           | `check/nextjs.json`             | None: Next.js builds it.          |
| Astro site                            | `check/astro.json`              | None: Astro builds it.            |
| SvelteKit app                         | See [SvelteKit](#sveltekit)     | None: Vite builds it.             |
| Cloudflare Worker                     | `check/cloudflare-workers.json` | None: Wrangler builds it.         |

What each `build/` preset does:

| Preset                            | Result                                                                                                                   |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `build/node-library.json`         | Writes JavaScript, declarations, declaration maps and source maps to `dist`.                                             |
| `build/react-library.json`        | Same as `build/node-library.json`, with DOM types and `jsx: "react-jsx"`.                                                |
| `build/node-library-bundled.json` | Writes nothing. Checks `src` with the declaration rules your bundler needs. See [Bundled libraries](#bundled-libraries). |
| `build/node-app.json`             | Writes JavaScript and source maps to `dist`, without declarations.                                                       |
| `build/express.json`              | Same as `build/node-app.json`.                                                                                           |
| `build/node-native.json`          | Same as `build/node-app.json`, and rewrites `.ts` imports to `.js`.                                                      |

`build/node-library.json`, `build/react-library.json` and `build/node-app.json` build incrementally and keep their build info in `dist/tsconfig.tsbuildinfo`, so deleting `dist` always triggers a full build. Leave that file out of the published package, and add `*.tsbuildinfo` to `.gitignore`:

```json
{
  "files": ["dist", "!**/*.tsbuildinfo"]
}
```

The `check/` presets cover `src`, `scripts` and `*.config.ts`, except where a section below says otherwise. Tests have their own project: see [Tests](#tests).

### Bundled libraries

tsdown, tsup and similar bundlers write the JavaScript and the declarations themselves. tsdown writes declarations much faster when `isolatedDeclarations` is on, and `build/node-library-bundled.json` keeps it on. Point your bundler at `tsconfig.build.json`, for example `tsconfig: 'tsconfig.build.json'` in `tsdown.config.ts`.

`tsc -p tsconfig.build.json` then checks that every export in `src` has the explicit type the bundler needs, without writing files.

### Node.js running TypeScript

Recent Node.js versions run `.ts` files directly by removing the types. `check/node-native.json` lets you import with the `.ts` extension:

```ts
import { double } from './double.ts';
```

Run the source with `node src/index.ts`. `base.json` already turns on `erasableSyntaxOnly`, so TypeScript reports syntax that Node.js cannot remove, such as `enum`.

To ship compiled JavaScript too, build with `build/node-native.json`. It rewrites `./double.ts` to `./double.js` in the output.

### Vite

Vite runs `vite.config.ts` in Node.js and your app in the browser, so they need different types. Use three files, as Vite's own templates do:

`tsconfig.json`:

```json
{
  "files": [],
  "references": [
    { "path": "./tsconfig.app.json" },
    { "path": "./tsconfig.node.json" }
  ]
}
```

`tsconfig.app.json`:

```json
{
  "extends": "@famiglio/typescript-config/check/react-app.json",
  "compilerOptions": { "types": ["vite/client"] }
}
```

`tsconfig.node.json`:

```json
{
  "extends": "@famiglio/typescript-config/check/vite-node.json"
}
```

Type-check both with `tsc -b`. `check/react-app.json` covers `src` with DOM types, bundler module resolution, `jsx: "react-jsx"` and `.ts` imports. `check/vite-node.json` covers `*.config.ts` and `scripts` with Node.js types only.

### SvelteKit

SvelteKit writes `.svelte-kit/tsconfig.json` with its paths and file list. List it first, then the preset:

```json
{
  "extends": [
    "./.svelte-kit/tsconfig.json",
    "@famiglio/typescript-config/check/sveltekit.json"
  ]
}
```

`check/sveltekit.json` adds the strict settings, DOM types, bundler module resolution and `checkJs`, and keeps SvelteKit's file list. Use `svelte-check` for `.svelte` files.

### Next.js and Astro

`next build` reads `tsconfig.json`, so `check/nextjs.json` covers every `.ts`, `.tsx` and `.mts` file, `next-env.d.ts`, `.next/types` and `.next/dev/types` (the route types of `next dev`), except the `tests` and `e2e` folders. It adds the `next` plugin, `allowJs` and `jsx: "preserve"`, maps `@/*` to `src/*`, and turns off `noPropertyAccessFromIndexSignature` so that CSS Modules, which are typed with an index signature, allow `styles.page`. If your app has no `src` folder, set `paths` in your `tsconfig.json`, for example `{ "@/*": ["./*"] }`.

`check/astro.json` covers every file except the `tests` and `e2e` folders, plus `.astro/types.d.ts`, with DOM types, bundler module resolution, `allowJs` and `jsx: "preserve"`. Use `astro check` for `.astro` files.

### Cloudflare Workers

Run `wrangler types` to write `worker-configuration.d.ts`. `check/cloudflare-workers.json` includes it, and has no DOM or Node.js types, because Workers have neither. If you turn on the `nodejs_compat` flag, add `"types": ["node"]` to your `tsconfig.json`.

## Tests

Tests get their own TypeScript project in their folder, such as `tests/tsconfig.json`. Editors use the nearest `tsconfig.json`, so test files get the test settings and your source never sees test globals such as `describe`.

List your project's `check/` preset first, then the `test/` preset for your test runner:

```json
{
  "extends": [
    "@famiglio/typescript-config/check/react-app.json",
    "@famiglio/typescript-config/test/vitest-globals.json"
  ]
}
```

The `check/` preset gives the tests the same module resolution, JSX and DOM settings as the code they import. The `test/` preset only changes the file list to its folder and adds the test runner's types, so it never works on its own.

| Preset                     | Test runner                                         | Types                                     |
| -------------------------- | --------------------------------------------------- | ----------------------------------------- |
| `test/vitest.json`         | Vitest, importing `describe` and `it` from `vitest` | The project's types                       |
| `test/vitest-globals.json` | Vitest with `globals: true`                         | `node` and `vitest/globals`               |
| `test/jest.json`           | Jest                                                | `node` and `jest` (`@types/jest`)         |
| `test/node-test.json`      | Node.js test runner, `node --test`                  | `node`                                    |
| `test/playwright.json`     | Playwright, usually in `e2e/tsconfig.json`          | `node`, and DOM types for `page.evaluate` |

Type-check each project on its own, for example `tsc -p tsconfig.json && tsc -p tests && tsc -p e2e`.

- **DOM tests**: for jsdom, happy-dom or browser mode, start from a `check/` preset with DOM types, such as `check/react-app.json` or `check/react-library.json`.
- **Extra types**: a `test/` preset that sets `types` replaces the list from the `check/` preset. To keep a type such as `vite/client`, list it again in `compilerOptions.types` of your tests `tsconfig.json`.
- **Node.js running TypeScript**: with `check/node-native.json` and `test/node-test.json`, tests can import `.ts` files, and `node --test tests/*.test.ts` runs them without a build.
- **Tests next to the source**: tests inside `src`, such as `src/sum.test.ts`, belong to the `tsconfig.json` project. Import `describe` and `it` from your test runner there, because that project has no test globals.

## What `base.json` enables

Every `build/` and `check/` preset extends `base.json`. You can also extend it on its own.

- `target` and `lib` set to `ES2024`, with `NodeNext` modules and module resolution.
- `strict`, plus `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noImplicitOverride`, `noImplicitReturns`, `noPropertyAccessFromIndexSignature` and `noFallthroughCasesInSwitch`.
- `isolatedModules`, `isolatedDeclarations`, `verbatimModuleSyntax` and `erasableSyntaxOnly`, so each file can be compiled on its own and type-only imports are explicit.
- `resolveJsonModule`, `esModuleInterop` and `skipLibCheck`.
- `types` set to `["node"]`, so install `@types/node` as a dev dependency.

`noPropertyAccessFromIndexSignature` means you read keys of a record with brackets, such as `process.env['PORT']`, and declared properties with a dot.

`isolatedDeclarations` requires explicit types on exported values, such as `export function double(value: number): number`. TypeScript accepts it only together with `declaration` or `composite`, so only `build/node-library.json`, `build/react-library.json` and `build/node-library-bundled.json` keep it on.

## How the presets are built

The files live in `presets/`. Each preset combines `base.json` with small layers from `presets/layers/`, using a list in `extends`:

| Layer              | Sets                                                                                 |
| ------------------ | ------------------------------------------------------------------------------------ |
| `dom.json`         | DOM types.                                                                           |
| `react.json`       | `jsx: "react-jsx"`.                                                                  |
| `bundler.json`     | `module: "ESNext"` and `moduleResolution: "Bundler"`.                                |
| `emit.json`        | Compiles `src` to `dist` with source maps. Every `build/` preset uses it.            |
| `check.json`       | Type-checks without emitting files. Every `check/` preset uses it.                   |
| `check-files.json` | The `src`, `scripts` and `*.config.ts` file list.                                    |
| `test-files.json`  | Every file in the folder of the tests `tsconfig.json`. Every `test/` preset uses it. |

A `check/` preset never inherits from a `build/` preset, so it gets no output settings. A `test/` preset never inherits `base.json`, so it does not undo the `check/` preset listed before it. `express.json` and `build/node-native.json` extend the `node-app.json` preset in their own folder. The layers are not part of the public API and can change in any release.

## Migrating from 5.x

The presets moved into `build/` and `check/`:

| 5.x                  | 6.0                                                                                                                                           |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `node-library.json`  | `build/node-library.json`                                                                                                                     |
| `react-library.json` | `build/react-library.json`, which now emits files. Use `check/react-library.json` for type checking only.                                     |
| `check.json`         | `check/node-library.json`, or the `check/` preset for your project type. Tests now need their own `tests/tsconfig.json`: see [Tests](#tests). |
| `nextjs.json`        | `check/nextjs.json`                                                                                                                           |
| `base.json`          | `base.json`                                                                                                                                   |

The `check/` presets no longer cover `tests`. Add a `tests/tsconfig.json` that extends your `check/` preset and a `test/` preset, and add `tsc -p tests` to your type-check script.

`base.json` now turns on `noImplicitReturns` and `noPropertyAccessFromIndexSignature`. Replace `obj.key` with `obj['key']` where TypeScript reports error TS4111.

## Development

`pnpm test` runs three test files:

- `tests/presets.test.ts` checks the exports and how presets and layers extend each other.
- `tests/compile.test.ts` compiles the projects in `tests/fixtures` with TypeScript 6 and TypeScript 7, and checks what each preset accepts, rejects and writes.
- `tests/resolved-config.test.ts` compares the settings each preset resolves to with snapshots. After an intended change, update them with `pnpm vitest run --update` and review the diff.

## VS Code

VS Code includes TypeScript support, so no extension is needed. By default it uses its own bundled TypeScript version. To use the version installed in your project, the one that `tsc` uses, add these settings to `.vscode/settings.json`:

<!-- prettier-ignore -->
```jsonc
{
  // TypeScript
  "js/ts.tsdk.path": "node_modules/typescript/lib",
  "js/ts.tsdk.promptToUseWorkspaceVersion": true
}
```

VS Code then asks whether to use the workspace version when you open a TypeScript file. Choose **Allow**. The `next` plugin of `check/nextjs.json` works only with the workspace version.

## License

[MIT](./LICENSE)
