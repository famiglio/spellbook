# @famiglio/ide-config

## 6.0.0

### Major Changes

- [#89](https://github.com/famiglio/spellbook/pull/89) [`838f175`](https://github.com/famiglio/spellbook/commit/838f1756f146a02bc05b5e1242b1104c70451611) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Require Node.js 26 or later. Every package now declares `engines.node: ">=26"`, so the package manager warns on an older Node.js at install time, instead of the configurations failing later when a tool loads them. Upgrade Node.js to 26 before you update.

## 5.2.0

### Minor Changes

- [#65](https://github.com/famiglio/spellbook/pull/65) [`ede8433`](https://github.com/famiglio/spellbook/commit/ede8433d0f2bb6363412f03453695f1cca8fe3cc) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Comment out the optional parts of the VS Code templates, so that each project turns on only what it uses: the CSpell, Rust, Python, and Go settings, and the Vitest extension. Recommend `jimeh.executable-on-save` and `rpinski.shebang-snippets`, and offer the Claude Code, Google Antigravity, and Aikido extensions, commented out.
  
  To keep the old behavior after you copy the files again, remove the `//` in front of those settings and extensions.

- [#64](https://github.com/famiglio/spellbook/pull/64) [`68909f4`](https://github.com/famiglio/spellbook/commit/68909f4e482a1a233b07e7e0fe4e8da93e3e85d1) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Raise the commit message header length limit from 72 to 100 characters across Commitlint (`header-max-length: 100`), czg (`maxHeaderLength: 99`, leaving 1 character for `!`), and VS Code (`git.inputValidationSubjectLength: 100`).

## 5.1.1

No changes in this release.

## 5.1.0

### Minor Changes

- [#23](https://github.com/famiglio/spellbook/pull/23) [`1310744`](https://github.com/famiglio/spellbook/commit/131074417c887e19e3205c5f2c7e9028a0de9eac) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Add `@famiglio/ide-config`, one package with the editor files of the spellbook configs: the `.editorconfig` of `@famiglio/editorconfig`, exported as `@famiglio/ide-config/editorconfig`, and the VS Code `settings.json` and `extensions.json` of `@famiglio/vscode-config`, in the `vscode/` folder and exported as `@famiglio/ide-config/vscode/settings.json` and `@famiglio/ide-config/vscode/extensions.json`.
