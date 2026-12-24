---
'@famiglio/ide-config': major
---

`.editorconfig` and `vscode/` move to `assets/`, so that the editors do not apply them to the folder of the package. The exports, such as `@famiglio/ide-config/editorconfig`, keep their names, but the paths in `node_modules` change: copy the files from `node_modules/@famiglio/ide-config/assets/`.
