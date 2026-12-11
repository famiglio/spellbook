# @famiglio/editorconfig

## 5.1.0

### Minor Changes

- [#23](https://github.com/famiglio/spellbook/pull/23) [`1310744`](https://github.com/famiglio/spellbook/commit/131074417c887e19e3205c5f2c7e9028a0de9eac) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Deprecate `@famiglio/editorconfig` and `@famiglio/vscode-config` in favor of `@famiglio/ide-config`, which ships the same `.editorconfig` and, in its `vscode/` folder, the same `settings.json` and `extensions.json`. To migrate, install `@famiglio/ide-config`, remove the deprecated package, and copy the files from `node_modules/@famiglio/ide-config/`.

## 5.0.0

### Major Changes

- [#8](https://github.com/famiglio/spellbook/pull/8) [`ca7c022`](https://github.com/famiglio/spellbook/commit/ca7c0220c13f16647637ac0cc17b91dc032aaf9f) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Remove the `@famiglio/editorconfig/.editorconfig` export. Import `@famiglio/editorconfig/editorconfig` instead, which resolves to the same file.
  
  Go files now use hard tabs, as gofmt requires, and the Makefile rule also matches `GNUmakefile`, `makefile` and `*.mk` files.

## 4.0.0

No changes in this release.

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
