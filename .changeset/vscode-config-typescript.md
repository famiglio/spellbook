---
'@famiglio/vscode-config': major
---

`settings.json` now points `js/ts.tsdk.path` at `node_modules/@typescript/native`, the TypeScript 7 language service of the `typescriptteam.native-preview` extension. A project that uses only TypeScript 6 sets it back to `node_modules/typescript/lib`.

`extensions.json` now recommends extensions for Vitest, TypeScript errors, GitLens, GitHub pull requests, Conventional Commits, Mermaid diagrams, TOML and ShellCheck, and lists the Python, Rust and Go extensions as comments to uncomment. It marks Biome, markdownlint and shell-format as unwanted, because ESLint and Prettier do their work. Prettier now also formats `.gitconfig`, `.properties` and JSON5 files.
