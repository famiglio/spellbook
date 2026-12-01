# Tests

This guide explains how to run the tests, how they are configured, and how to write new ones. The packages are tested with [Vitest](https://vitest.dev/).

## Run the Tests

Run the tests of every package once:

```bash
pnpm test
```

`pnpm test` runs the `test` script of every package with Turborepo. The `test` task depends on the build of the package's dependencies (see [`turbo.json`](../../turbo.json)), so you do not have to build first. Turborepo caches the results, so the tests of unchanged packages are not run again. To run every test again, bypass the cache:

```bash
pnpm test --force
```

Run the tests of the package you work on in watch mode. Vitest runs the tests again when a file changes, and its keys work, such as `a` to run every test again or `q` to quit:

```bash
pnpm --filter @famiglio/shared-spells test:watch
```

Run the tests of one package only:

```bash
pnpm --filter @famiglio/shared-spells test
```

Run one test file only. Pass a file name filter after the script name:

```bash
pnpm --filter @famiglio/shared-spells test ignores
```

Write a coverage report of every package to its own `coverage/` folder (open `packages/<name>/coverage/index.html` in a browser). Turborepo caches the reports, like the tests:

```bash
pnpm test:coverage
```

Or of one package only:

```bash
pnpm --filter @famiglio/shared-spells test:coverage
```

No Git hook runs the tests. CI runs them on every pull request and every push to `main` (see below), so run `pnpm test` before you push.

## Continuous Integration

The [Code Quality, Tests, and Build](../../.github/workflows/code-quality-and-tests.yml) workflow runs on every pull request and on every push to `main`. After `pnpm install --frozen-lockfile` and `pnpm build`, it checks the commit messages of the pull request with Commitlint, then runs `pnpm lint:workspace`, `pnpm fmt:check`, `pnpm lint:spelling`, `pnpm lint:types` and `pnpm test`, each as a separate step, so the failing check is easy to find.

## Configuration

- Each tested package has a `vitest.config.ts`. It names the project after the package, runs the files in `tests/` that end with `.test.ts`, and restores mocks and environment variables after each test (`restoreMocks`, `unstubEnvs`). Its `coverage` settings measure `src/` with the V8 provider and write the report to the `coverage/` folder of the package.
- There is no root Vitest configuration: each package runs its own tests, and Turborepo runs `test` and `test:coverage` in every package.
- Vitest runs the TypeScript sources directly, so the tests do not need a build of the package under test.

## What the Tests Cover

| Package                         | Tests                                                                                                                                                                                   |
| :------------------------------ | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@famiglio/shared-spells`       | Ignore patterns and import groups, commit types, and workspace discovery on temporary Bun workspaces and on this pnpm workspace.                                                        |
| `@famiglio/eslint-plugin`       | The import group builder, and the configurations linting code samples with the ESLint API.                                                                                              |
| `@famiglio/prettier-config`     | The configuration formatting files of a temporary project, with its overrides and plugins, and the ignore patterns with `prettier.getFileInfo`.                                         |
| `@famiglio/cspell-config`       | The dictionaries, ignores and custom words.                                                                                                                                             |
| `@famiglio/commitlint-config`   | The rules, linting valid and invalid commit messages with `@commitlint/lint`, and the prompt.                                                                                           |
| `@famiglio/cz-config`           | The prompt types, scopes and limits.                                                                                                                                                    |
| `@famiglio/typescript-config`   | The presets and layers and how they extend each other, sample projects compiled with TypeScript 6 and 7, and snapshots of the settings each preset resolves to.                         |
| `@famiglio/vuoto`               | Detection and normalization of each character, glob expansion, loading the configuration files and `.gitignore`, `vuoto init`, and checking and fixing files on disk.                   |
| `@famiglio/drpx`                | Configuration loading and schemas, SemVer and Conventional Commits bumps, `.npmrc` registry resolution, package discovery and sorting, release engines, JSR publishing and `drpx init`. |
| `@famiglio/eslint-plugin-vuoto` | The plugin and its presets, the rule options, and every rule reporting and fixing code samples with the ESLint `RuleTester`.                                                            |

## Write Tests

- Every new feature, utility function or bug fix must have tests.
- Prefer tests that use the real tools: lint a code sample with ESLint, format a file with Prettier, lint a commit message with Commitlint. They catch mistakes that a test of the configuration object misses.
- Put the tests in the `tests/` folder at the root of the package, not next to the source files. `tests/tsconfig.json` type-checks them with the `check/node-library.json` and `test/vitest.json` presets of `@famiglio/typescript-config`, and the `lint:types` script runs it with `tsc -p tests`. The build leaves `tests/` out.
- Name each test file after the module that it tests, with the `.test.ts` extension, for example `tests/discover-workspace-scopes.test.ts` for `src/discover-workspace-scopes.ts`. Put shared helpers in a file without `.test`, such as `tests/helpers.ts`.
- Name the top-level `describe` block after the package and the module:

  ```ts
  describe('@famiglio/shared-spells (discoverWorkspaceScopes)', () => {
    // ...
  });
  ```

- Import the Vitest functions explicitly. Globals are not enabled:

  ```ts
  import { describe, expect, it } from 'vitest';
  ```

- Import the code under test from `../src/` with the `.js` extension:

  ```ts
  import { discoverWorkspaceScopes } from '../src/discover-workspace-scopes.js';
  ```

- Tests that write files must use a temporary folder (`mkdtempSync(path.join(os.tmpdir(), '<prefix>-'))`) and remove it after the test. Do not write files into the repository. A test that needs the package dependencies, such as Prettier plugins, can create the folder in `node_modules/.cache/` instead.
- Test files follow the same lint rules as the source code, including JSDoc comments on helper functions.

To add tests to a package that has none:

1. Add `vitest` (`catalog:`) to the `devDependencies` of the package.
2. Add a `test` script: `vitest run`.
3. Copy the `vitest.config.ts` of another package and change the project name. Add the `test`, `test:coverage` and `test:watch` scripts, and `vitest` and `@vitest/coverage-v8` to the development dependencies.
