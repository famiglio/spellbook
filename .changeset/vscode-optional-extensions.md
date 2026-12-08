---
'@famiglio/vscode-config': minor
---

`extensions.json` now recommends only the extensions that every project uses, plus `mrmlnc.vscode-json5` for JSON5 files. The extensions for Python, Rust, TOML, shell scripts and Turborepo are listed as comments at the top of the file: remove the `//` in front of the ones your project uses. ShellCheck (`timonwong.shellcheck`) is new in that list.
