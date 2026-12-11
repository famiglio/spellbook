---
'@famiglio/editorconfig': minor
'@famiglio/vscode-config': minor
---

Deprecate `@famiglio/editorconfig` and `@famiglio/vscode-config` in favor of `@famiglio/ide-config`, which ships the same `.editorconfig` and, in its `vscode/` folder, the same `settings.json` and `extensions.json`. To migrate, install `@famiglio/ide-config`, remove the deprecated package, and copy the files from `node_modules/@famiglio/ide-config/`.
