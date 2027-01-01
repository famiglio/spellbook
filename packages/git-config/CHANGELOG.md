# @famiglio/git-config

## 8.0.0

### Major Changes

- [#153](https://github.com/famiglio/spellbook/pull/153) [`ce57bcc`](https://github.com/famiglio/spellbook/commit/ce57bcc3ac513bc735311207e9954d0869a04b3e) Thanks [@dcdavidev](https://github.com/dcdavidev)! - The Git files are now only a reference: you read them, and copy by hand the parts that you want. They lose the dot in their names, such as `assets/gitconfig` and `assets/gitignore`. The exports, such as `@famiglio/git-config/gitconfig`, keep their names. If your Git configuration includes `assets/.gitconfig` from `node_modules`, it stops working without an error: follow "Move from Version 7" in the README. The `spellbook-configure-git` skill only shows and explains the files, and no longer changes your Git configuration.

## 7.0.0

### Major Changes

- [#128](https://github.com/famiglio/spellbook/pull/128) [`046faec`](https://github.com/famiglio/spellbook/commit/046faec02f64eaf898c04e668aa384a259415f74) Thanks [@dcdavidev](https://github.com/dcdavidev)! - The Git files move to `assets/`, so that Git does not apply them to the folder of the package. The exports, such as `@famiglio/git-config/gitconfig`, keep their names, but the paths in `node_modules` change, and Git skips a missing `include.path` without an error. Include `../node_modules/@famiglio/git-config/assets/.gitconfig`, change the scripts that copy a file of the package, and follow "Move from version 6" in the README.

### Minor Changes

- [#127](https://github.com/famiglio/spellbook/pull/127) [`329f989`](https://github.com/famiglio/spellbook/commit/329f9897ea7a50480dbecd4fd4d48e9098d90f84) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Each package now publishes its companion agent skill in `skills/`. Run `npx skills sync -y` in a project to link the skill of the version that it installs. `npx skills add famiglio/spellbook` still works, and `npx skills update` moves an installed skill to its new path by itself.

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
