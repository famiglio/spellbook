# Package.json Scripts Naming Conventions

Every script in the `scripts` field of a `package.json` in this repository follows one grammar:

```text
action[:target][:modifier]
```

- **action**: what the script does. One verb or a short, well-known name: `build`, `fmt`, `lint`.
- **target** (optional): what the action runs on, for example `types`, `spelling` or `workspace`.
- **modifier** (optional): how the action runs. The modifier always comes last.

Segments are separated by `:`. Words inside a segment are separated by `-`.

The full convention lives in the [npm script naming conventions gist](https://gist.github.com/dcdavidev/d3e7722932b87e2cd37843417603bc9b). This page applies it to the spellbook monorepo.

## Modifiers

| Modifier | Meaning                                                       |
| -------- | ------------------------------------------------------------- |
| `check`  | Report problems and change nothing. Exits non-zero on errors. |
| `fix`    | Apply automatic fixes.                                        |

The bare action has the behaviour that people expect from it:

- `lint` only checks. Fixes are always opt-in with `:fix` (for example `lint:workspace:fix`).
- `fmt` writes the formatted files. `fmt:check` only checks, for CI.

## Rules

1. **Full words in targets.** Write `spelling`, not `spell`; `types`, not `ts`.
2. **Group related scripts under one action.** All checks that read the code without changing it are `lint:*`: `lint:workspace`, `lint:spelling`, `lint:types`. Do not add separate top-level names such as `spellcheck` or `typecheck`.
3. **An aggregate script runs every script in its group.** `lint` runs every `lint:*` check and `fmt:check`; `lint:fix` runs the fixing variants. The aggregates are Turborepo tasks: add a new check to the `dependsOn` list of `lint` (and `lint:fix`) in [`turbo.json`](../../turbo.json).
4. **Do not shadow pnpm built-ins.** `pnpm publish`, `pnpm version` and `pnpm install` are built-in commands. A script name must work with the short form `pnpm <name>`.
5. **Root scripts that run on the whole repository are root Turborepo tasks.** Register them in `turbo.json` with the `//#` prefix, for example `//#lint:spelling`, so that Turborepo can cache them and run them in the right order.
6. **Keep the `scripts` field sorted alphabetically.** Prettier sorts it for you.

## Named Exceptions

These scripts do not follow the grammar, because the names are conventions of their own:

- `build`, `test`: the standard names that tools expect.
- `dev`: runs the packages in watch mode. No package defines it yet.
- `prepack` and `postpack`: npm lifecycle scripts. They run before and after `pnpm pack` and `pnpm publish`.

## Root Scripts

| Script               | What it does                                                                                    |
| -------------------- | ----------------------------------------------------------------------------------------------- |
| `build`              | Builds every package (`turbo run build`).                                                       |
| `dev`                | Runs the `dev` script of every package (`turbo run dev`).                                       |
| `fmt`                | Formats all files with Prettier.                                                                |
| `fmt:check`          | Checks formatting and changes nothing.                                                          |
| `lint`               | Runs `lint:types` in every package, and `lint:workspace`, `lint:spelling` and `fmt:check`.      |
| `lint:fix`           | Runs `lint:workspace:fix` and `fmt`, and `lint:types` and `lint:spelling`.                      |
| `lint:spelling`      | Checks spelling with CSpell.                                                                    |
| `lint:types`         | Type-checks every package (`turbo run lint:types`).                                             |
| `lint:workspace`     | Checks every file with ESLint.                                                                  |
| `lint:workspace:fix` | Checks every file with ESLint and applies the automatic fixes.                                  |
| `release:publish`    | Builds every package and publishes the new versions to npm (`changeset publish`).               |
| `release:version`    | Bumps the versions and writes the changelogs from the pending changesets (`changeset version`). |
| `test`               | Runs the tests of every package (`turbo run test`).                                             |
| `test:coverage`      | Runs every test once with the root Vitest config and writes a coverage report to `coverage/`.   |
| `test:watch`         | Runs the tests of every package in watch mode, with the root Vitest config.                     |

Pass extra flags after the script name, for example `pnpm build --force` to bypass the Turborepo cache.

## Package Scripts

Every TypeScript package in `packages/*` defines the same four scripts:

| Script       | What it does                                                                      |
| ------------ | --------------------------------------------------------------------------------- |
| `build`      | Compiles `src/` to `dist/` with type declarations (`tsc -p tsconfig.build.json`). |
| `lint:types` | Type-checks the package without emitting files (`tsc -p tsconfig.json`).          |
| `prepack`    | Copies the root `LICENSE` into the package before it is packed.                   |
| `postpack`   | Removes the files that `prepack` copied from the root, other than `LICENSE`.      |
| `test`       | Runs the package tests once (`vitest run`).                                       |

`@famiglio/typescript-config` has no build and defines only `prepack` and `test`. `@famiglio/vscode-config` and `@famiglio/editorconfig` define only `prepack` and `postpack`.

## Adding a Script

1. Pick the action. Reuse an existing one if it fits.
2. Add a target in full words if the action can run on more than one thing.
3. Add `check` or `fix` only if the script has a variant with that behaviour.
4. If the script belongs to a group with an aggregate (`lint`, `lint:fix`), add it to the aggregate in `turbo.json`.
5. If the script runs on the whole repository, register it in `turbo.json` as a root task (`//#<name>`), with its `inputs` so that the cache works.
