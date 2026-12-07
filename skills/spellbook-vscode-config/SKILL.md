---
name: spellbook-vscode-config
description: Add and update the VS Code settings and extension recommendations of @famiglio/vscode-config for the spellbook configs (ESLint, Prettier, CSpell, Commitlint, TypeScript, Turborepo, Next.js, Rust, Python). Covers copying and merging .vscode/settings.json and .vscode/extensions.json, what the settings do, and adapting them to a project. Use when the user works on .vscode/ files in a project that uses the spellbook configs.
---

# spellbook VS Code

This skill adds the `.vscode/settings.json` and `.vscode/extensions.json` of **`@famiglio/vscode-config`**. They make VS Code lint, format and spell-check files as the spellbook command-line tools do.

## 1. Add the Files

The best way is `sbx init vscode` (see the `spellbook-setup` skill). It installs the package and copies the files, or merges them into existing ones: missing settings and recommendations are added, and the user's values, comments and formatting are kept.

By hand, on macOS and Linux:

```sh
pnpm add -D @famiglio/vscode-config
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

Copying replaces the user's files: check that `.vscode/` is empty first, or use `sbx init vscode`. VS Code cannot extend settings from a package, so the copied files belong to the project. Run `sbx init vscode` again to get the changes of a new version.

Then reopen the project. VS Code offers to install the recommended extensions, and asks whether to use the workspace TypeScript version: choose **Allow**.

## 2. Extensions

| Extension                               | Used for                                              |
| --------------------------------------- | ----------------------------------------------------- |
| `charliermarsh.ruff`                    | Python linting and formatting with Ruff.              |
| `dbaeumer.vscode-eslint`                | ESLint problems and fixes.                            |
| `editorconfig.editorconfig`             | `.editorconfig` settings.                             |
| `esbenp.prettier-vscode`                | Formatting with Prettier.                             |
| `github.vscode-github-actions`          | GitHub Actions workflows.                             |
| `joshbolduc.commitlint`                 | Commit message checks in Source Control.              |
| `ms-python.python`                      | Python language support (with Pylance).               |
| `redhat.vscode-yaml`                    | YAML files.                                           |
| `rust-lang.rust-analyzer`               | Rust language support, formatting and Clippy.         |
| `streetsidesoftware.code-spell-checker` | Spell checking with CSpell.                           |
| `tamasfe.even-better-toml`              | TOML files such as `Cargo.toml` and `pyproject.toml`. |
| `vercel.turbo`                          | Turborepo tasks and `turbo.json` completion.          |

## 3. Settings

- **Editor:** 2-space indentation, LF, UTF-8, a final newline and no trailing whitespace, as in `.editorconfig`, with rulers at 80, 88 and 100 characters.
- **Prettier:** the default formatter for every language, format on save, only when the project has a Prettier configuration.
- **ESLint:** fixes on save, ESLint for JavaScript, TypeScript, JSON, JSONC, Markdown, CSS and shell files, and the right `eslint.config.*` for each package of a monorepo. TypeScript does not organize imports on save, so it does not undo the ESLint import order.
- **TypeScript:** the version in `node_modules/typescript`. Auto-imports use the `.js` extension, single quotes and `import type`.
- **CSpell:** the project `.config/cspell.yaml`.
- **Git:** the commit message box warns past 72 characters in the subject and 100 in a line, the Commitlint limits.
- **Markdown:** word wrap, and trailing spaces are kept.
- **Rust, Python and TOML:** rustfmt with Clippy, Ruff with Pylance in `standard` mode, and Prettier for TOML.
- **Next.js:** editor tabs of App Router files show their route, for example `blog/[slug] (page)`.
- **Explorer, search and file watching:** related files are nested, and `node_modules`, `.turbo`, `dist`, `.next`, `.vercel`, `target`, virtual environments, caches and lock files are left out.

## 4. Adapt to the Project

- If the CSpell configuration is not `.config/cspell.yaml`, change `cSpell.import`.
- If the project does not use pnpm, change `npm.packageManager`.
- Leave settings for languages the project does not use: they do nothing without the files. Remove recommendations only if the user asks.

<!-- cspell:ignore charliermarsh dbaeumer esbenp joshbolduc tamasfe -->
