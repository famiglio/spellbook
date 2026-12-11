# @famiglio/vscode-config

## 5.1.0

### Minor Changes

- [#23](https://github.com/famiglio/spellbook/pull/23) [`1310744`](https://github.com/famiglio/spellbook/commit/131074417c887e19e3205c5f2c7e9028a0de9eac) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Deprecate `@famiglio/editorconfig` and `@famiglio/vscode-config` in favor of `@famiglio/ide-config`, which ships the same `.editorconfig` and, in its `vscode/` folder, the same `settings.json` and `extensions.json`. To migrate, install `@famiglio/ide-config`, remove the deprecated package, and copy the files from `node_modules/@famiglio/ide-config/`.

## 5.0.0

### Major Changes

- [#8](https://github.com/famiglio/spellbook/pull/8) [`ca7c022`](https://github.com/famiglio/spellbook/commit/ca7c0220c13f16647637ac0cc17b91dc032aaf9f) Thanks [@dcdavidev](https://github.com/dcdavidev)! - `settings.json` now points `js/ts.tsdk.path` at `node_modules/@typescript/native`, the TypeScript 7 language service of the `typescriptteam.native-preview` extension. A project that uses only TypeScript 6 sets it back to `node_modules/typescript/lib`.
  
  `extensions.json` now recommends extensions for Vitest, TypeScript errors, GitLens, GitHub pull requests, Conventional Commits, Mermaid diagrams, TOML and ShellCheck, and lists the Python, Rust and Go extensions as comments to uncomment. It marks Biome, markdownlint and shell-format as unwanted, because ESLint and Prettier do their work. Prettier now also formats `.gitconfig`, `.properties` and JSON5 files.

## 4.0.0

### Minor Changes

- [#6](https://github.com/famiglio/spellbook/pull/6) [`d1d5bd9`](https://github.com/famiglio/spellbook/commit/d1d5bd9f211e240b85a231ea6fd04e071c540079) Thanks [@dcdavidev](https://github.com/dcdavidev)! - `extensions.json` now recommends only the extensions that every project uses, plus `mrmlnc.vscode-json5` for JSON5 files. The extensions for Python, Rust, TOML, shell scripts and Turborepo are listed as comments at the top of the file: remove the `//` in front of the ones your project uses. ShellCheck (`timonwong.shellcheck`) is new in that list.

## 3.0.0

No changes in this release.

## 2.0.0

### Major Changes

- chore(release): automated major release bump

## 1.1.1

### Patch Changes

- chore(release): automated patch release bump

## 1.1.0

### Minor Changes

- chore(release): automated minor release bump

## 1.0.4

### Patch Changes

- chore(release): automated patch release bump

## 1.0.3

### Patch Changes

- chore(release): automated patch release bump

## 1.0.2

### Patch Changes

- chore(release): automated patch release bump

## 1.0.1

### Patch Changes

- chore(release): automated patch release bump
