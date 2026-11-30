---
name: spellbook-editorconfig
description: Add and update the .editorconfig file of @famiglio/editorconfig, which matches the spellbook Prettier formatting. Covers copying and merging the file, its indentation and line length rules per language, and the VS Code EditorConfig extension. Use when the user works on .editorconfig or editor indentation in a project that uses the spellbook configs.
---

# spellbook EditorConfig

This skill adds the `.editorconfig` file of **`@famiglio/editorconfig`**. It matches the formatting of `@famiglio/prettier-config`, so files look the same before and after Prettier formats them.

## 1. Add the File

The best way is `sbx init editorconfig` (see the `spellbook-setup` skill). It installs the package and copies the file, or merges it into an existing `.editorconfig`: missing sections and properties are added, and the user's values are kept.

By hand:

```sh
pnpm add -D @famiglio/editorconfig
cp node_modules/@famiglio/editorconfig/.editorconfig .editorconfig
```

On Windows (PowerShell):

```powershell
Copy-Item node_modules/@famiglio/editorconfig/.editorconfig .editorconfig
```

Editors read `.editorconfig` only from the folders of the project, so the file must be copied: it cannot be referenced from the package. The copied file belongs to the project. To get the changes of a new version, run `sbx init editorconfig` again (it merges), or copy the file again (it replaces).

The file is also exported as `@famiglio/editorconfig/.editorconfig` for tools that resolve it from the package.

## 2. Rules

The file sets `root=true`, so editors do not look for `.editorconfig` files in the parent folders.

| Files                                  | Indentation | Max line length | Other rules                                                         |
| -------------------------------------- | ----------- | --------------- | ------------------------------------------------------------------- |
| All files                              | 2 spaces    |                 | UTF-8, LF, final newline, no trailing whitespace                    |
| JavaScript and TypeScript              | 2 spaces    | 80              |                                                                     |
| Astro, Svelte and Vue                  | 2 spaces    |                 |                                                                     |
| JSON, JSON5 and JSONC                  | 2 spaces    |                 |                                                                     |
| `.*rc` files                           | 2 spaces    |                 |                                                                     |
| YAML                                   | 2 spaces    |                 |                                                                     |
| Markdown                               |             |                 | Trailing whitespace is kept: two trailing spaces make a line break. |
| TOML                                   | 2 spaces    | 100             |                                                                     |
| XML and SVG                            | 2 spaces    |                 |                                                                     |
| Shell scripts (`.sh`, `.bash`, `.zsh`) | 2 spaces    |                 |                                                                     |
| Rust                                   | 4 spaces    | 100             | rustfmt defaults.                                                   |
| Python                                 | 4 spaces    | 88              | PEP 8 and Ruff defaults.                                            |
| `Makefile`                             | Tabs (4)    |                 | Make requires tabs.                                                 |

When you change these values, change the matching Prettier options too (`tabWidth`, `printWidth`, `endOfLine`), or the editor and Prettier will disagree.

## 3. Editors

Most editors read `.editorconfig` without a plugin. VS Code needs the EditorConfig extension (`editorconfig.editorconfig`), which `@famiglio/vscode-config` recommends.

`@famiglio/prettier-config` formats `.editorconfig` itself with the INI parser.
