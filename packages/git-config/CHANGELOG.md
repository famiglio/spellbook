# @famiglio/git-config

## 6.0.0

### Major Changes

- [#89](https://github.com/famiglio/spellbook/pull/89) [`838f175`](https://github.com/famiglio/spellbook/commit/838f1756f146a02bc05b5e1242b1104c70451611) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Require Node.js 26 or later. Every package now declares `engines.node: ">=26"`, so the package manager warns on an older Node.js at install time, instead of the configurations failing later when a tool loads them. Upgrade Node.js to 26 before you update.

### Patch Changes

- [#95](https://github.com/famiglio/spellbook/pull/95) [`f1878df`](https://github.com/famiglio/spellbook/commit/f1878df930f1074e59149afb94381722f8edf243) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Correct descriptions that did not match the packages. `@famiglio/git-config` has settings, aliases, attributes and ignore patterns, and no Git hooks. The comments of the `jsonc` and `editorconfig` overrides of `@famiglio/prettier-config`, and the examples of `getScopeDescription` in `@famiglio/shared-spells`, now say what the code does.

## 5.2.0

No changes in this release.

## 5.1.1

### Patch Changes

- [#44](https://github.com/famiglio/spellbook/pull/44) [`7b52a7f`](https://github.com/famiglio/spellbook/commit/7b52a7fba31d6ff0cc66239851548dee841089bf) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Ignore CodeRabbit backup folders, local AI agent plugins, credential files, and extra log files in `.gitignore`.

## 5.1.0

No changes in this release.

## 5.0.0

### Major Changes

- [#8](https://github.com/famiglio/spellbook/pull/8) [`ca7c022`](https://github.com/famiglio/spellbook/commit/ca7c0220c13f16647637ac0cc17b91dc032aaf9f) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Add `@famiglio/git-config`, a shareable Git configuration: `.gitconfig` with aliases and defaults, platform files for Linux, macOS and Windows, `.gitattributes` for LF line endings and binary files, and `.gitignore`. Use it globally through `include.path`, or per project; the package README explains both setups.
