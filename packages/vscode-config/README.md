# @famiglio/vscode-config

<!-- cspell:ignore bierner charliermarsh coderabbit dbaeumer debugpy eamodio errorlens esbenp foxundermoon gitlens joshbolduc markdownlint mrmlnc pylance tamasfe timonwong typescriptteam usernamehw vivaxy yoavbls -->

> [!WARNING]
> **Deprecated.** Use [`@famiglio/ide-config`](https://github.com/famiglio/spellbook/tree/main/packages/ide-config) instead: it ships the same `settings.json` and `extensions.json` in its `vscode/` folder, exported as `@famiglio/ide-config/vscode/settings.json` and `@famiglio/ide-config/vscode/extensions.json`, together with the `.editorconfig`. To migrate, run `pnpm remove @famiglio/vscode-config && pnpm add -D @famiglio/ide-config`, and copy the files from `node_modules/@famiglio/ide-config/vscode/`.

Shareable [VS Code](https://code.visualstudio.com/) settings and extension recommendations for projects that use the spellbook configurations: ESLint, Prettier, CSpell, Commitlint, TypeScript, Vitest, Git/GitHub, and Turborepo, with Next.js, Rust, Python, and Go support.

## Install

```sh
pnpm add -D @famiglio/vscode-config
```

## Usage

VS Code cannot extend settings from a package, so copy the files into the `.vscode/` folder of your project.

On macOS and Linux:

```sh
mkdir -p .vscode
cp node_modules/@famiglio/vscode-config/settings.json .vscode/settings.json
cp node_modules/@famiglio/vscode-config/extensions.json .vscode/extensions.json
```

On Windows (PowerShell):

```powershell
New-Item -ItemType Directory -Force .vscode
Copy-Item node_modules/@famiglio/vscode-config/settings.json .vscode/settings.json
Copy-Item node_modules/@famiglio/vscode-config/extensions.json .vscode/extensions.json
```

Then reopen the project. VS Code offers to install the recommended extensions, and asks whether to use the TypeScript version of the workspace: choose **Allow**.

The copied files are yours: change them as your project needs. Copy them again to get the changes of a new version of the package.

## Extensions

`extensions.json` recommends the extensions for JavaScript, TypeScript, formatting, linting, testing, Git/GitHub, and configuration files:

| Extension                                                           | Used for                                              |
| ------------------------------------------------------------------- | ----------------------------------------------------- |
| `vercel.turbo`                                                      | Turborepo tasks and `turbo.json` completion.          |
| `dbaeumer.vscode-eslint`                                            | ESLint problems and fixes.                            |
| `editorconfig.editorconfig`                                         | `.editorconfig` settings.                             |
| `esbenp.prettier-vscode`                                            | Formatting with Prettier.                             |
| `streetsidesoftware.code-spell-checker`                             | Spell checking with CSpell.                           |
| `streetsidesoftware.code-spell-checker-cspell-bundled-dictionaries` | Bundled multi-language dictionaries for CSpell.       |
| `vitest.explorer`                                                   | Running, debugging, and watching Vitest tests.        |
| `typescriptteam.native-preview`                                     | TypeScript 7 (`@typescript/native`) language service. |
| `yoavbls.pretty-ts-errors`                                          | Formatted, readable TypeScript diagnostics.           |
| `usernamehw.errorlens`                                              | Inline diagnostic messages on each line.              |
| `eamodio.gitlens`                                                   | Git blame, history, and repository inspection.        |
| `github.vscode-github-actions`                                      | GitHub Actions workflows.                             |
| `github.vscode-pull-request-github`                                 | GitHub pull requests and issues in VS Code.           |
| `vivaxy.vscode-conventional-commits`                                | Conventional Commits authoring prompt.                |
| `joshbolduc.commitlint`                                             | Commit message checks in Source Control.              |
| `coderabbit.coderabbit-vscode`                                      | CodeRabbit AI code reviews in the editor.             |
| `bierner.markdown-mermaid`                                          | Mermaid diagram rendering in Markdown previews.       |
| `tamasfe.even-better-toml`                                          | TOML files such as `Cargo.toml` and `pyproject.toml`. |
| `timonwong.shellcheck`                                              | Shell script checks with ShellCheck.                  |
| `mrmlnc.vscode-json5`                                               | JSON5 files such as `.github/renovate.json5`.         |
| `redhat.vscode-yaml`                                                | YAML files and their schemas.                         |

It also lists, commented out, optional language extensions for other ecosystems. Remove the `//` in front of the ones that your project uses:

| Extension                      | Used for                                     |
| ------------------------------ | -------------------------------------------- |
| `charliermarsh.ruff`           | Python linting and formatting with Ruff.     |
| `ms-python.python`             | Python language support.                     |
| `ms-python.vscode-pylance`     | Python type checking and IntelliSense.       |
| `ms-python.debugpy`            | Python debugging.                            |
| `ms-python.vscode-python-envs` | Python virtual environment management.       |
| `rust-lang.rust-analyzer`      | Rust language support, rustfmt, and Clippy.  |
| `golang.go`                    | Go language support, `gofmt`, and debugging. |

`unwantedRecommendations` flags extensions that conflict with the spellbook tools:

| Extension                        | Why it is unwanted                                                                                |
| -------------------------------- | ------------------------------------------------------------------------------------------------- |
| `DavidAnson.vscode-markdownlint` | Markdown is linted by ESLint (`@famiglio/eslint-plugin`) and formatted by Prettier.               |
| `foxundermoon.shell-format`      | Shell scripts are linted by ESLint + ShellCheck and formatted by Prettier (`prettier-plugin-sh`). |

## Settings

`settings.json` sets up:

- **Editor:** 2-space indentation, LF line endings, UTF-8, a final newline, and no trailing whitespace, as in `.editorconfig`, with rulers at 80 (Prettier print width), 88 (Ruff line length), and 100 characters.
- **Prettier:** the default formatter for every language, format on save, and only when the project has a Prettier configuration. `.editorconfig`, `.gitconfig*`, `.properties`, `.json5`, shell, TOML, XML, and SVG files are formatted too, with the Prettier plugins.
- **ESLint:** automatic fixes on save, ESLint for JavaScript, TypeScript, JSON, JSONC, JSON5, Markdown, CSS, and shell files, and the right `eslint.config.*` for each package of a monorepo (`eslint.workingDirectories`). TypeScript does not organize imports on save so it does not undo the ESLint import order.
- **TypeScript:** uses `node_modules/@typescript/native` (TypeScript 7 with `typescriptteam.native-preview`). Projects that use TypeScript 6 without `@typescript/native` should change `js/ts.tsdk.path` to `node_modules/typescript/lib`. Auto-imports use the `.js` extension (needed by `NodeNext` modules), single quotes, and `import type` for types, and imports update when you move a file.
- **CSpell:** spell checking with the project `.config/cspell.yaml`.
- **pnpm:** the package manager for the npm scripts view.
- **Git:** the commit message box warns when the subject is longer than 72 characters or a line is longer than 100, matching `@famiglio/commitlint-config`.
- **Markdown:** word wrap, and trailing spaces are kept because two trailing spaces make a line break.
- **Rust:** `rust-analyzer` formats Rust files with `rustfmt` (4 spaces, ruler at 100 characters) and checks them with Clippy.
- **Python:** Ruff formats Python files (4 spaces, ruler at 88 characters), fixes problems, and sorts imports on save. Pylance checks types in `standard` mode.
- **Go:** `golang.go` formats Go files (`gofmt`, tabs with a 4-space display width) and organizes imports on save.
- **TOML:** Prettier formats `Cargo.toml`, `pyproject.toml`, and other TOML files at 100 characters, matching `@famiglio/prettier-config`.
- **Custom tab labels:** shows package/skill names for `packages/*/package.json`, `packages/*/README.md`, and `skills/*/SKILL.md`, and routes for Next.js App Router files (such as `blog/[slug] (page)`).
- **File associations:** maps `.czrc` to JSON, `.editorconfig` and `.gitconfig*` / `*.gitconfig*` to INI, and `.prettierignore` to ignore syntax.
- **Search, watcher, and hidden files:** hides Python bytecode caches, and excludes `node_modules`, `.turbo`, `dist`, `coverage`, `.vitest`, `.next`, `.vercel`, `target`, virtual environments, caches, lock files, and build info files from search and file watching.

The settings expect the CSpell configuration in `.config/cspell.yaml`, where `@famiglio/cspell-config` expects it. Change `cSpell.import` if your CSpell configuration has another path.

## License

[MIT](./LICENSE)
