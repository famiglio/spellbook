# @famiglio/editorconfig

> [!WARNING]
> **Deprecated.** Use [`@famiglio/ide-config`](https://github.com/famiglio/spellbook/tree/main/packages/ide-config) instead: it ships the same `.editorconfig`, exported as `@famiglio/ide-config/editorconfig`, together with the VS Code settings and extension recommendations. To migrate, run `pnpm remove @famiglio/editorconfig && pnpm add -D @famiglio/ide-config`, and copy `.editorconfig` from `node_modules/@famiglio/ide-config/`.

A shareable [EditorConfig](https://editorconfig.org) file with the indentation and line rules used by the spellbook configurations. It matches the formatting of [`@famiglio/prettier-config`](https://github.com/famiglio/spellbook/tree/main/packages/prettier-config), so files look the same before and after Prettier formats them.

## Install

```sh
pnpm add -D @famiglio/editorconfig
```

## Usage

Editors read `.editorconfig` files only from the folders of your project, so copy the file into the project root.

On macOS and Linux:

```sh
cp node_modules/@famiglio/editorconfig/.editorconfig .editorconfig
```

On Windows (PowerShell):

```powershell
Copy-Item node_modules/@famiglio/editorconfig/.editorconfig .editorconfig
```

Most editors read `.editorconfig` without a plugin. VS Code needs the [EditorConfig extension](https://marketplace.visualstudio.com/items?itemName=EditorConfig.EditorConfig) (`editorconfig.editorconfig`), which [`@famiglio/vscode-config`](https://github.com/famiglio/spellbook/tree/main/packages/vscode-config) recommends.

The copied file is yours: change it as your project needs. Copy it again to get the changes of a new version of the package.

The file is also exported as `@famiglio/editorconfig/editorconfig`, for tools that resolve it from the package.

## Rules

The file sets `root=true`, so editors do not look for other `.editorconfig` files in the parent folders.

| Files                                         | Indentation | Max line length | Other rules                                                         |
| --------------------------------------------- | ----------- | --------------- | ------------------------------------------------------------------- |
| All files                                     | 2 spaces    |                 | UTF-8, LF, final newline, no trailing whitespace                    |
| JavaScript and TypeScript                     | 2 spaces    | 80              |                                                                     |
| Astro, Svelte and Vue                         | 2 spaces    |                 |                                                                     |
| JSON, JSON5 and JSONC                         | 2 spaces    |                 |                                                                     |
| `.*rc` files                                  | 2 spaces    |                 |                                                                     |
| YAML                                          | 2 spaces    |                 |                                                                     |
| Markdown                                      |             |                 | Trailing whitespace is kept: two trailing spaces make a line break. |
| TOML                                          | 2 spaces    | 100             |                                                                     |
| XML and SVG                                   | 2 spaces    |                 |                                                                     |
| Shell scripts (`.sh`, `.bash`, `.zsh`)        | 2 spaces    |                 |                                                                     |
| Rust                                          | 4 spaces    | 100             | rustfmt defaults.                                                   |
| Python                                        | 4 spaces    | 88              | PEP 8 and Ruff defaults.                                            |
| Go (`*.go`)                                   | Tabs (4)    |                 | `gofmt` requires hard tabs.                                         |
| `Makefile`, `GNUmakefile`, `makefile`, `*.mk` | Tabs (4)    |                 | Make requires hard tabs.                                            |

## License

[MIT](./LICENSE)
