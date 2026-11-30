# Architecture

This guide explains how the spellbook repository is organized, how the packages depend on each other, and how Turborepo builds and checks them.

## Repository Layout

```text
spellbook/
├── packages/            # the published packages
│   └── <package>/
│       ├── src/         # TypeScript sources
│       ├── tests/       # Vitest tests
│       │   └── tsconfig.json    # type checking of the tests (check/node-library.json + test/vitest.json)
│       ├── dist/        # build output (not committed)
│       ├── package.json
│       ├── tsconfig.json        # type checking of src and config files (check/node-library.json)
│       ├── tsconfig.build.json  # build (build/node-library.json)
│       └── README.md
├── .changeset/          # pending changesets and the Changesets config
├── docs/                # contributor documentation
├── .config/             # tool configuration (Lefthook)
├── .vscode/             # shared editor settings
├── commitlint.config.mjs
├── cspell.config.mjs
├── cz.config.mjs
├── eslint.config.ts
├── prettier.config.ts
├── pnpm-workspace.yaml  # workspace packages and the dependency catalog
└── turbo.json           # Turborepo tasks
```

## Packages

| Package                         | Role                                                                                                                                                                                                                                               |
| :------------------------------ | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@famiglio/sbx`                 | The `spellbookx` command-line interface, also installed as `sbx`.                                                                                                                                                                                  |
| `@famiglio/shared-spells`       | Shared data and helpers: ignore patterns, import groups, commit types and workspace discovery.                                                                                                                                                     |
| `@famiglio/eslint-plugin`       | ESLint flat configurations.                                                                                                                                                                                                                        |
| `@famiglio/prettier-config`     | Prettier configuration.                                                                                                                                                                                                                            |
| `@famiglio/cspell-config`       | CSpell configuration.                                                                                                                                                                                                                              |
| `@famiglio/commitlint-config`   | Commitlint configuration.                                                                                                                                                                                                                          |
| `@famiglio/cz-config`           | czg prompt configuration.                                                                                                                                                                                                                          |
| `@famiglio/typescript-config`   | `tsconfig` presets, published as plain JSON files.                                                                                                                                                                                                 |
| `@famiglio/editorconfig`        | EditorConfig file, copied from the root `.editorconfig` when the package is packed.                                                                                                                                                                |
| `@famiglio/vscode-config`       | VS Code settings and extension recommendations, copied from the root `.vscode/` folder when the package is packed.                                                                                                                                 |
| `@famiglio/vuoto`               | The `vuoto` command-line interface and library, which find and fix invisible and unusual Unicode whitespace. It also ships the JSON and YAML schemas of its configuration file, copied from the root `schemas/` folder when the package is packed. |
| `@famiglio/eslint-plugin-vuoto` | ESLint rules for the same characters, built on the character patterns of `@famiglio/vuoto`.                                                                                                                                                        |
| `@famiglio/drpx`                | The `drpx` command-line interface and library, which version, tag and publish packages to npm and JSR. It also ships the JSON and YAML schemas of its configuration file, copied from the root `schemas/` folder when the package is packed.       |

### Dependencies Between Packages

```text
typescript-config  ◄── every TypeScript package (dev dependency, for its tsconfig files)

shared-spells  ◄── eslint-plugin
               ◄── cspell-config
               ◄── commitlint-config
               ◄── cz-config
               ◄── sbx

vuoto  ◄── eslint-plugin-vuoto

drpx  (no workspace runtime dependencies)

prettier-config  (no workspace runtime dependencies)
```

`@famiglio/shared-spells` holds everything that more than one tool needs, so that the tools agree with each other:

- **Ignores:** ESLint and CSpell skip the same files.
- **Import groups:** the ESLint import-sorting rule is built from them.
- **Commit types and scopes:** Commitlint accepts exactly the types and scopes that czg offers.
- **Package manager detection:** `spellbookx init` installs packages with the package manager that the workspace discovery finds.

Put new shared values in `shared-spells` instead of copying them between packages.

### Workspace Scopes

Commitlint and czg accept the names of the workspace packages as commit scopes. `@famiglio/shared-spells` finds them when the configuration is loaded: it detects the package manager (from the `packageManager` field or the lock files) and asks it for the workspace packages, for example with `pnpm ls -r --depth -1 --json`. The results are cached for each folder. Detection never throws: if it fails, only the `release` scope is offered.

Because of this, a new package becomes a valid commit scope as soon as it is added to the workspace, with no configuration change.

## Build

Each TypeScript package compiles `src/` to `dist/` with `tsc -p tsconfig.build.json`. The output is ECMAScript modules with type declarations, declaration maps and source maps. There is no bundler.

`@famiglio/typescript-config` has no build: its JSON files are published as they are.

Each package's `prepack` script copies the root `LICENSE` into the package folder, so that every published package contains it.

`@famiglio/editorconfig` and `@famiglio/vscode-config` also copy their files from the root in `prepack`, and remove them again in `postpack`. The copies are ignored by Git, but ESLint and CSpell would check them if they stayed in the working tree.

## The Repository Uses Its Own Packages

The root configuration files load the workspace packages:

| File                    | Loads                                       |
| :---------------------- | :------------------------------------------ |
| `eslint.config.ts`      | `@famiglio/eslint-plugin` (`recommended`)   |
| `prettier.config.ts`    | `@famiglio/prettier-config`                 |
| `cspell.config.mjs`     | `@famiglio/cspell-config`                   |
| `commitlint.config.mjs` | `@famiglio/commitlint-config`               |
| `cz.config.mjs`         | `@famiglio/cz-config`, with emoji turned on |

The packages are loaded from their `dist/` folders, so they must be built before the repository can lint itself. Turborepo handles this, as described below.

## Turborepo Tasks

[`turbo.json`](../../turbo.json) defines the tasks. Tasks whose names start with `//#` run once in the repository root; the others run in every package that has the script.

| Task                    | Depends on                                                                                                 |
| :---------------------- | :--------------------------------------------------------------------------------------------------------- |
| `build`                 | The `build` of the package's dependencies (`^build`).                                                      |
| `lint:types`            | `^build`.                                                                                                  |
| `lint`                  | `lint:types` in every package, and `//#lint:workspace`, `//#lint:spelling` and `//#fmt:check` in the root. |
| `lint:fix`              | `lint:types`, `//#lint:spelling`, `//#lint:workspace:fix` and `//#fmt`.                                    |
| `test`                  | `^build`: runs the Vitest tests of each package.                                                           |
| `//#lint:workspace`     | `^build`: runs ESLint on the whole repository.                                                             |
| `//#lint:workspace:fix` | `^build`: runs ESLint with automatic fixes. Not cached.                                                    |
| `//#fmt`                | `^build` and `//#lint:workspace:fix`: runs Prettier after ESLint. Not cached.                              |
| `//#fmt:check`          | `^build`: checks formatting.                                                                               |
| `//#lint:spelling`      | Runs CSpell on the whole repository.                                                                       |

ESLint and Prettier run once for the whole repository instead of once in each package. This is faster, and the same configuration applies to every file.

## Dependency Versions

Versions of dependencies that are used by more than one package are set once in the `catalog` of [`pnpm-workspace.yaml`](../../pnpm-workspace.yaml). The packages refer to them with `catalog:`:

```json
{
  "dependencies": {
    "eslint-plugin-unicorn": "catalog:"
  }
}
```

When the packages are published, pnpm replaces `catalog:` with the version from the catalog, and `workspace:*` with the version of the workspace package.
