# @famiglio/vscode-config

<!-- cspell:ignore charliermarsh dbaeumer esbenp joshbolduc tamasfe -->

Shareable [VS Code](https://code.visualstudio.com/) settings and extension recommendations for projects that use the spellbook configurations: ESLint, Prettier, CSpell, Commitlint, TypeScript and Turborepo, with Next.js, Rust and Python support.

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

`extensions.json` recommends the extensions that every project uses:

| Extension                               | Used for                                 |
| --------------------------------------- | ---------------------------------------- |
| `dbaeumer.vscode-eslint`                | ESLint problems and fixes.               |
| `editorconfig.editorconfig`             | `.editorconfig` settings.                |
| `esbenp.prettier-vscode`                | Formatting with Prettier.                |
| `github.vscode-github-actions`          | GitHub Actions workflows.                |
| `joshbolduc.commitlint`                 | Commit message checks in Source Control. |
| `mrmlnc.vscode-json5`                   | JSON5 files.                             |
| `redhat.vscode-yaml`                    | YAML files.                              |
| `streetsidesoftware.code-spell-checker` | Spell checking with CSpell.              |

It also lists, commented out, the extensions that only some projects need. Remove the `//` in front of the ones that your project uses:

| Extension                  | Used for                                              |
| -------------------------- | ----------------------------------------------------- |
| `charliermarsh.ruff`       | Python linting and formatting with Ruff.              |
| `ms-python.python`         | Python language support (with Pylance).               |
| `rust-lang.rust-analyzer`  | Rust language support, formatting and Clippy.         |
| `tamasfe.even-better-toml` | TOML files such as `Cargo.toml` and `pyproject.toml`. |
| `timonwong.shellcheck`     | Shell script checks with ShellCheck.                  |
| `vercel.turbo`             | Turborepo tasks and `turbo.json` completion.          |

## Settings

`settings.json` sets up:

- **Editor:** 2-space indentation, LF line endings, UTF-8, a final newline and no trailing whitespace, as in `.editorconfig`, with rulers at 80 (the Prettier print width), 88 (the Ruff line length) and 100 characters.
- **Prettier:** the default formatter for every language, format on save, and only when the project has a Prettier configuration. Shell, TOML, XML and `.editorconfig` files are formatted too, with the Prettier plugins.
- **ESLint:** automatic fixes on save, ESLint for JavaScript, TypeScript, JSON, JSONC, Markdown, CSS and shell files, and the right `eslint.config.*` for each package of a monorepo (`eslint.workingDirectories`). TypeScript does not organize imports on save, so that it does not undo the ESLint import order.
- **TypeScript:** the TypeScript version installed in the project (`node_modules/typescript`) instead of the one bundled with VS Code. Auto-imports use the `.js` extension (needed by `NodeNext` modules), single quotes and `import type` for types, and imports are updated when you move a file.
- **CSpell:** spell checking with the project `.config/cspell.yaml`.
- **pnpm:** the package manager for the npm scripts view.
- **Git:** the commit message box warns when the subject is longer than 72 characters or a line is longer than 100, the Commitlint limits.
- **Markdown:** word wrap, and trailing spaces are kept, because two trailing spaces make a line break.
- **Rust:** rust-analyzer formats Rust files with rustfmt (4 spaces, a ruler at 100 characters) and checks them with Clippy.
- **Python:** Ruff formats Python files (4 spaces, a ruler at 88 characters), and fixes problems and sorts imports when you save. Pylance checks types in `standard` mode.
- **TOML:** Prettier formats `Cargo.toml`, `pyproject.toml` and other TOML files, as the command line does, with a ruler at 100 characters, the TOML print width of `@famiglio/prettier-config`.
- **Next.js:** editor tabs of App Router files that share a name show their route, for example `blog/[slug] (page)` instead of `page.tsx`. `next-env.d.ts` is nested under `next.config.*`. The `next` TypeScript plugin, turned on by the `nextjs.json` preset of `@famiglio/typescript-config`, works because the workspace TypeScript version is used.
- **Explorer:** related files are nested under `package.json`, `README.md`, `tsconfig.json`, `Cargo.toml` and `pyproject.toml`, and Python bytecode caches are hidden.
- **Search and file watching:** `node_modules`, `.turbo`, `dist`, `.next`, `.vercel`, Rust `target` folders, Python virtual environments and caches, lock files and build info files are left out, which keeps VS Code fast in a monorepo.

The settings expect the CSpell configuration in `.config/cspell.yaml`, where `sbx init cspell` creates it. Change `cSpell.import` if your CSpell configuration has another name.

## License

This project is open-source software licensed under the [MIT License](https://github.com/famiglio/spellbook/blob/main/LICENSE).

- **Author & Creator**: [Davide Di Criscito](https://github.com/dcdavidev)
- **Copyright**: © 2026 Davide Di Criscito and contributors.

For full license details and permissions, see the [LICENSE](https://github.com/famiglio/spellbook/blob/main/LICENSE) file.
