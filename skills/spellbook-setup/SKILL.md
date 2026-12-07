---
name: spellbook-setup
description: Set up the @famiglio spellbook suite (ESLint, Prettier, CSpell, Commitlint, czg, EditorConfig, VS Code, Lefthook) in a JavaScript or TypeScript project with the spellbookx CLI (`sbx init`). Use when the user asks to add or set up linting, formatting, spell checking, commit message checks, Git hooks or editor settings, or mentions spellbook, spellbookx, sbx or the @famiglio configs.
---

# spellbook Setup

This skill sets up the spellbook configurations in a project with `@famiglio/sbx`, the spellbook command-line interface. It installs two commands that do the same thing: `spellbookx` and `sbx`.

For the details of one package, use its own skill: `spellbook-eslint-plugin`, `spellbook-prettier-config`, `spellbook-cspell-config`, `spellbook-commitlint-config`, `spellbook-cz-config`, `spellbook-editorconfig`, `spellbook-typescript-config`, `spellbook-vscode-config` or `spellbook-shared-spells`.

## 1. Inspect the Project

Before you run anything, check:

1. **The project root:** the folder with `package.json`. `sbx init` fails without it.
2. **The package manager:** the `packageManager` field of `package.json`, or the lock file (`pnpm-lock.yaml`, `yarn.lock`, `package-lock.json`, `bun.lock`).
3. **A monorepo:** `pnpm-workspace.yaml`, or a `workspaces` field in `package.json`.
4. **Existing configurations:** `eslint.config.*`, `.prettierrc*`, `prettier.config.*`, `cspell.*`, `commitlint.config.*`, `cz.config.*`, `lefthook.*`, `.editorconfig`, `.vscode/`. `sbx init` keeps them (section 5), so tell the user what you found.
5. **The frameworks:** a Next.js application (`next` in the dependencies) needs the `nextjs` ESLint configuration and the `nextjs.json` TypeScript preset.

## 2. Choose the Tools

| Tool           | Installs                                                                            | Creates                                                                                                                                       |
| -------------- | ----------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `commitlint`   | `@famiglio/commitlint-config`, `@commitlint/cli`, `@commitlint/config-conventional` | `commitlint.config.mjs`                                                                                                                       |
| `cspell`       | `@famiglio/cspell-config`, `cspell`                                                 | `.config/cspell.yaml`, `.config/cspell/project-words.txt`, the `lint:spelling` script, the spelling job of an existing Lefthook configuration |
| `cz` or `czg`  | `@famiglio/cz-config`, `czg`                                                        | `cz.config.mjs`                                                                                                                               |
| `editorconfig` | `@famiglio/editorconfig`                                                            | `.editorconfig`, copied from the package                                                                                                      |
| `eslint`       | `@famiglio/eslint-plugin`, `eslint`, `typescript`                                   | `eslint.config.mjs`                                                                                                                           |
| `lefthook`     | `lefthook`                                                                          | `lefthook.yml` for the tools of the project, and the `prepare` script                                                                         |
| `prettier`     | `@famiglio/prettier-config`, `prettier`                                             | `prettier.config.mjs` and `.prettierignore`, from the package                                                                                 |
| `vscode`       | `@famiglio/vscode-config`                                                           | `.vscode/settings.json` and `.vscode/extensions.json`, copied from the package                                                                |

`sbx init` does not set up `@famiglio/typescript-config`. Use the `spellbook-typescript-config` skill for it.

## 3. Run `sbx init`

Name all the tools in one command, so that the packages are installed with one install. Always name them: without tools, in a terminal, `sbx init` starts an interactive installer that waits for answers.

```sh
pnpm dlx @famiglio/sbx init eslint prettier cspell commitlint cz editorconfig vscode lefthook
```

Use the runner of the project's package manager: `pnpm dlx`, `npx`, `yarn dlx` or `bunx`. If `@famiglio/sbx` is already a dependency, run `pnpm exec sbx init ...` (or `npx sbx init ...`).

Add `lefthook` last, or in the same command as the other tools: its jobs are built from the tools named in the command and from the ones already in the dependencies of `package.json`.

| Option            | Effect                                                                                                                                                                     |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--skip-install`  | Writes the files without installing. `editorconfig`, `prettier` and `vscode` then need their packages already installed.                                                   |
| `-n`, `--dry-run` | Reports what would be installed, created and merged, and changes nothing. Run it first to show the user the plan.                                                          |
| `-a`, `--auto`    | Sets up every tool that fits the project: all of them, except `lefthook` outside a Git repository. Use it instead of naming the tools when the user wants the whole suite. |
| `-f`, `--force`   | Overwrites existing files, and makes the package values win in merges.                                                                                                     |
| `-h`, `--help`    | Shows the help of `init`.                                                                                                                                                  |

Do not pass `--force` unless the user asks for it: it replaces the user's own configuration values.

## 4. Read the Output

Each file gets one line, then a summary:

| Line           | Meaning                                                              |
| -------------- | -------------------------------------------------------------------- |
| 📦 Installing… | The install command that runs. Its own output follows.               |
| ✨ Created     | A new file was written.                                              |
| 🔀 Merged      | An existing file got what was missing.                               |
| ♻️ Overwrote   | An existing file was replaced (only with `--force`).                 |
| 👌 Kept        | The file was already up to date.                                     |
| ⏭️ Skipped     | The tool is already configured in another file. Nothing was written. |
| ❌             | An error. The exit code is `1`.                                      |

## 5. Existing Files

`sbx init` is safe to run again. It never deletes the user's configuration:

- These files are **merged** when they exist: `.editorconfig`, `.vscode/settings.json`, `.vscode/extensions.json`, `.prettierignore`, `lefthook.yml` (or `lefthook.yaml`, `.lefthook.yml`, `.config/lefthook.yml`) and the `prepare` and `lint:spelling` scripts of `package.json`. Missing entries are added; the user's values, comments and formatting are kept.
- Other configuration files are **kept**. If the tool is configured in another file (for example `.prettierrc.json`, `eslint.config.ts`, `lefthook.toml`) or in a `package.json` field (`prettier`, `commitlint`), nothing is written for it, even with `--force`.

If a file is skipped and the user wants the spellbook configuration anyway, tell them which file was found and let them decide whether to remove it.

## 6. Package Managers

- **pnpm:** before the install, `prettier` adds `*prettier-plugin-*` and `@prettier/plugin-*` to `publicHoistPattern`, and `lefthook` adds `lefthook: true` to `allowBuilds`, in the nearest `pnpm-workspace.yaml` (or a new one in the current folder). Without them, Prettier cannot find its plugins, and pnpm does not run the install script of Lefthook, so the install fails. In the root of a pnpm workspace, packages are installed with `-w`.
- **Lefthook:** the hooks use the commands of the detected package manager (`pnpm exec`, `npx --no`, `yarn`, `bunx`). After the install, `lefthook install` runs. With `--skip-install`, run it yourself.

The generated hooks:

- `pre-commit` fixes and checks the staged files with ESLint (`lint`), then Prettier (`fmt`), then CSpell (`lint:spelling`). `sbx init cspell` also adds the `lint:spelling` job to a Lefthook configuration that already exists.
- `commit-msg` checks the message with Commitlint (`lint:commit`).
- `post-merge` and `post-checkout` reinstall the dependencies when the lock file changes.
- There is no `pre-push` hook: run the full lint and the tests in CI.

## 7. Scripts

`sbx init` adds only the `prepare` script (`lefthook`) and the `lint:spelling` script (`cspell`). Suggest these scripts to the user, and add them only if they agree:

```json
{
  "scripts": {
    "commit": "czg",
    "fmt": "prettier --ignore-unknown --write .",
    "fmt:check": "prettier --ignore-unknown --check .",
    "lint": "eslint --no-warn-ignored .",
    "lint:fix": "eslint --no-warn-ignored --fix ."
  }
}
```

## 8. Verify

1. Read `git diff` to see what was created and merged.
2. Run the tools: `pnpm exec eslint .`, `pnpm exec prettier --check .`, `pnpm exec cspell --no-progress .`.
3. Check the last commit message: `pnpm exec commitlint --from HEAD~1 --to HEAD --verbose`.
4. If Lefthook was set up, check that `.git/hooks/pre-commit` exists.

ESLint and Prettier may report many problems in an existing project. Ask the user before you run `eslint --fix` or `prettier --write` on the whole project: it can change many files.

## Troubleshooting

| Message                                       | Fix                                                         |
| --------------------------------------------- | ----------------------------------------------------------- |
| `no package.json in …`                        | Run the command in the project root.                        |
| `unknown tool: …`                             | Use one of the tool names in section 2.                     |
| `… is not installed`                          | Run without `--skip-install`, or install the package first. |
| `could not merge …: … is not valid JSON/YAML` | Fix the syntax of that file; it was left unchanged.         |
| `… in pnpm-workspace.yaml is not a list`      | Make `publicHoistPattern` a YAML list, then run again.      |
| `<manager> exited with code …`                | The install failed. Read its output above the message.      |

`sbx --help` and `sbx init --help` show the usage. `sbx --version` shows the installed version. The CLI needs Node.js 26 or later.
