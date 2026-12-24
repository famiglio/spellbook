# @famiglio/ide-config

<!-- cspell:ignore bierner charliermarsh coderabbit dbaeumer debugpy eamodio errorlens esbenp foxundermoon gitlens jimeh joshbolduc markdownlint mrmlnc pylance rpinski tamasfe timonwong typescriptteam usernamehw vivaxy yoavbls -->

Shareable editor files for projects that use the spellbook configurations, in one package:

- an [EditorConfig](https://editorconfig.org) file with the indentation and line rules of [`@famiglio/prettier-config`](https://github.com/famiglio/spellbook/tree/main/packages/prettier-config), so files look the same before and after Prettier formats them;
- [VS Code](https://code.visualstudio.com/) settings and extension recommendations for ESLint, Prettier, Commitlint, TypeScript, Git/GitHub, and Next.js, with optional parts for CSpell, Vitest, Turborepo, Rust, Python, and Go.

| File                            | Copy it to                | Export                                        |
| ------------------------------- | ------------------------- | --------------------------------------------- |
| `assets/.editorconfig`          | `.editorconfig`           | `@famiglio/ide-config/editorconfig`           |
| `assets/vscode/settings.json`   | `.vscode/settings.json`   | `@famiglio/ide-config/vscode/settings.json`   |
| `assets/vscode/extensions.json` | `.vscode/extensions.json` | `@famiglio/ide-config/vscode/extensions.json` |

In version 6 the files were in the root of the package. The exports keep their names, so only a path in `node_modules`, such as a copy command, needs `assets/`.

## Install

```sh
pnpm add -D @famiglio/ide-config
```

## Usage

Editors read `.editorconfig` only from the folders of your project, and VS Code cannot extend settings from a package, so copy the files into the project.

On macOS and Linux:

```sh
cp node_modules/@famiglio/ide-config/assets/.editorconfig .editorconfig
mkdir -p .vscode
cp node_modules/@famiglio/ide-config/assets/vscode/settings.json .vscode/settings.json
cp node_modules/@famiglio/ide-config/assets/vscode/extensions.json .vscode/extensions.json
```

On Windows (PowerShell):

```powershell
Copy-Item node_modules/@famiglio/ide-config/assets/.editorconfig .editorconfig
New-Item -ItemType Directory -Force .vscode
Copy-Item node_modules/@famiglio/ide-config/assets/vscode/settings.json .vscode/settings.json
Copy-Item node_modules/@famiglio/ide-config/assets/vscode/extensions.json .vscode/extensions.json
```

Then reopen the project in VS Code. It offers to install the recommended extensions, and asks whether to use the TypeScript version of the workspace: choose **Allow**. Most other editors read `.editorconfig` without a plugin.

The copied files are yours: change them as your project needs. Copy them again to get the changes of a new version of the package.

## EditorConfig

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

When you change an indentation, a line length or the line endings, change the matching Prettier options too (`tabWidth`, `printWidth`, `endOfLine`) and the `editor.rulers` of the VS Code settings, or the editor and Prettier disagree.

## VS Code extensions

`vscode/extensions.json` recommends the extensions for JavaScript, TypeScript, formatting, linting, Git/GitHub, and configuration files:

| Extension                                                           | Used for                                                       |
| ------------------------------------------------------------------- | -------------------------------------------------------------- |
| `dbaeumer.vscode-eslint`                                            | ESLint problems and fixes.                                     |
| `editorconfig.editorconfig`                                         | `.editorconfig` settings.                                      |
| `esbenp.prettier-vscode`                                            | Formatting with Prettier.                                      |
| `streetsidesoftware.code-spell-checker`                             | Spell checking with CSpell.                                    |
| `streetsidesoftware.code-spell-checker-cspell-bundled-dictionaries` | Bundled multi-language dictionaries for CSpell.                |
| `typescriptteam.native-preview`                                     | TypeScript 7 (`@typescript/native`) language service.          |
| `yoavbls.pretty-ts-errors`                                          | Formatted, readable TypeScript diagnostics.                    |
| `usernamehw.errorlens`                                              | Inline diagnostic messages on each line.                       |
| `eamodio.gitlens`                                                   | Git blame, history, and repository inspection.                 |
| `github.vscode-github-actions`                                      | GitHub Actions workflows.                                      |
| `github.vscode-pull-request-github`                                 | GitHub pull requests and issues in VS Code.                    |
| `vivaxy.vscode-conventional-commits`                                | Conventional Commits authoring prompt.                         |
| `joshbolduc.commitlint`                                             | Commit message checks in Source Control.                       |
| `bierner.markdown-mermaid`                                          | Mermaid diagram rendering in Markdown previews.                |
| `tamasfe.even-better-toml`                                          | TOML files such as `Cargo.toml` and `pyproject.toml`.          |
| `timonwong.shellcheck`                                              | Shell script checks with ShellCheck.                           |
| `jimeh.executable-on-save`                                          | Automatically makes scripts with a shebang executable on save. |
| `rpinski.shebang-snippets`                                          | Snippets for common script shebang lines.                      |
| `mrmlnc.vscode-json5`                                               | JSON5 files such as `.github/renovate.json5`.                  |
| `redhat.vscode-yaml`                                                | YAML files and their schemas.                                  |

It also lists, commented out, optional extensions. Remove the `//` in front of the ones that your project uses:

| Extension                      | Used for                                                |
| ------------------------------ | ------------------------------------------------------- |
| `vercel.turbo`                 | Turborepo tasks and `turbo.json` completion.            |
| `vitest.explorer`              | Running, debugging, and watching Vitest tests.          |
| `coderabbit.coderabbit-vscode` | CodeRabbit AI code reviews in the editor.               |
| `Anthropic.claude-code`        | Claude Code AI coding assistant.                        |
| `google.google-antigravity`    | Google Antigravity AI coding assistant.                 |
| `AikidoSecurity.aikido`        | Security scanning and vulnerability checks with Aikido. |
| `charliermarsh.ruff`           | Python linting and formatting with Ruff.                |
| `ms-python.python`             | Python language support.                                |
| `ms-python.vscode-pylance`     | Python type checking and IntelliSense.                  |
| `ms-python.debugpy`            | Python debugging.                                       |
| `ms-python.vscode-python-envs` | Python virtual environment management.                  |
| `rust-lang.rust-analyzer`      | Rust language support, rustfmt, and Clippy.             |
| `golang.go`                    | Go language support, `gofmt`, and debugging.            |

`unwantedRecommendations` flags extensions that conflict with the spellbook tools:

| Extension                        | Why it is unwanted                                                                                |
| -------------------------------- | ------------------------------------------------------------------------------------------------- |
| `biomejs.biome`                  | Code is linted by ESLint.                                                                         |
| `DavidAnson.vscode-markdownlint` | Markdown is linted by ESLint (`@famiglio/eslint-plugin`) and formatted by Prettier.               |
| `foxundermoon.shell-format`      | Shell scripts are linted by ESLint + ShellCheck and formatted by Prettier (`prettier-plugin-sh`). |

## VS Code settings

`vscode/settings.json` sets up:

- **Editor:** 2-space indentation, LF line endings, UTF-8, a final newline, and no trailing whitespace, as in `.editorconfig`, with rulers at 80 (Prettier print width), 88 (Ruff line length), and 100 characters.
- **Prettier:** the default formatter for every language, format on save, and only when the project has a Prettier configuration. `.editorconfig`, `.gitconfig*`, `.properties`, `.json5`, shell, TOML, XML, and SVG files are formatted too, with the Prettier plugins.
- **ESLint:** automatic fixes on save, ESLint for JavaScript, TypeScript, JSON, JSONC, JSON5, Markdown, CSS, and shell files, and the right `eslint.config.*` for each package of a monorepo (`eslint.workingDirectories`). TypeScript does not organize imports on save so it does not undo the ESLint import order.
- **TypeScript:** uses `node_modules/@typescript/native` (TypeScript 7 with `typescriptteam.native-preview`). Projects that use TypeScript 6 without `@typescript/native` should change `js/ts.tsdk.path` to `node_modules/typescript/lib`. Auto-imports use the `.js` extension (needed by `NodeNext` modules), single quotes, and `import type` for types, and imports update when you move a file.
- **pnpm:** the package manager for the npm scripts view.
- **Git:** the commit message box warns when the subject or a line is longer than 100 characters, matching `@famiglio/commitlint-config`.
- **Markdown:** word wrap, and trailing spaces are kept because two trailing spaces make a line break.
- **TOML:** Prettier formats `Cargo.toml`, `pyproject.toml`, and other TOML files at 100 characters, matching `@famiglio/prettier-config`.
- **Custom tab labels:** shows package/skill names for `packages/*/package.json`, `packages/*/README.md`, and `skills/*/SKILL.md`, and routes for Next.js App Router files (such as `blog/[slug] (page)`).
- **File associations:** maps `.czrc` to JSON, `.editorconfig` and `.gitconfig*` / `*.gitconfig*` to INI, and `.prettierignore` to ignore syntax.
- **Search, watcher, and hidden files:** hides Python bytecode caches, and excludes `node_modules`, `.turbo`, `dist`, `coverage`, `.vitest`, `.next`, `.vercel`, `target`, virtual environments, caches, lock files, and build info files from search and file watching.

It also has, commented out, optional settings. Remove the `//` in front of the ones that your project uses, and recommend the matching extension in `.vscode/extensions.json`:

- **CSpell:** spell checking with the project `.config/cspell.yaml`, where `@famiglio/cspell-config` expects it. Change `cSpell.import` if your CSpell configuration has another path.
- **Rust:** `rust-analyzer` formats Rust files with `rustfmt` (4 spaces, ruler at 100 characters) and checks them with Clippy.
- **Python:** Ruff formats Python files (4 spaces, ruler at 88 characters), fixes problems, and sorts imports on save. Pylance checks types in `standard` mode.
- **Go:** `golang.go` formats Go files (`gofmt`, tabs with a 4-space display width) and organizes imports on save.

## License

[MIT](./LICENSE)
