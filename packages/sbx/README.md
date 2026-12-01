# @famiglio/sbx

Summon your whole toolchain with a single spell. The spellbook command-line interface sets up linting, formatting, spelling, commit checks, Git hooks and editor settings in your project. It installs two commands that do the same thing: `spellbookx` and its short alias `sbx`.

## Install

```sh
pnpm add -D @famiglio/sbx
```

Or run it without installing it:

```sh
pnpm dlx @famiglio/sbx init eslint prettier
```

## Usage

```sh
spellbookx < command > [options]
sbx < command > [options]
```

| Option            | Description                |
| ----------------- | -------------------------- |
| `-h`, `--help`    | Show the help and exit.    |
| `-v`, `--version` | Show the version and exit. |

With no command, `spellbookx` shows the help. Run `spellbookx <command> --help` for the options of a command. An unknown command or option prints an error and the help, and exits with code `1`.

## `init`

Sets up the spellbook configuration of one or more tools in the current folder:

```sh
sbx init eslint prettier cspell
```

To set up every tool that fits the project without naming them, pass `--auto`. It chooses all the tools, except `lefthook` outside a Git repository, and works in CI too:

```sh
sbx init --auto
```

Without tools, in a terminal, `init` starts an interactive installer:

```sh
sbx init
```

It asks which tools to set up (all of them are selected), whether to install the packages now, and whether to overwrite existing configuration files, then runs `init` with your answers. An option that you pass, such as `--skip-install`, `--force` or `--dry-run`, is not asked again or is passed on. Press Ctrl+C to stop without changing anything. Outside a terminal, for example in CI, `init` without tools fails: name the tools instead.

Run it in the project root, next to `package.json`. For each tool, `init` installs the packages as development dependencies and creates the configuration files:

| Tool           | Installs                                                                            | Creates                                                                                                                                           |
| -------------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `commitlint`   | `@famiglio/commitlint-config`, `@commitlint/cli`, `@commitlint/config-conventional` | `commitlint.config.mjs`                                                                                                                           |
| `cspell`       | `@famiglio/cspell-config`, `cspell`                                                 | `.config/cspell.yaml`, `.config/cspell/project-words.txt`, the `lint:spelling` script, and the spelling job of an existing Lefthook configuration |
| `cz` or `czg`  | `@famiglio/cz-config`, `czg`                                                        | `cz.config.mjs`                                                                                                                                   |
| `editorconfig` | `@famiglio/editorconfig`                                                            | `.editorconfig`, copied from the package                                                                                                          |
| `eslint`       | `@famiglio/eslint-plugin`, `eslint`, `typescript`                                   | `eslint.config.mjs`                                                                                                                               |
| `lefthook`     | `lefthook`                                                                          | `lefthook.yml` for the tools of the project, and the `prepare` script                                                                             |
| `prettier`     | `@famiglio/prettier-config`, `prettier`                                             | `prettier.config.mjs` and `.prettierignore`, from the package                                                                                     |
| `vscode`       | `@famiglio/vscode-config`                                                           | `.vscode/settings.json` and `.vscode/extensions.json`, copied from the package                                                                    |

With pnpm, `prettier` also adds `*prettier-plugin-*` and `@prettier/plugin-*` to the `publicHoistPattern` of `pnpm-workspace.yaml`, so that Prettier can find its plugins, and `lefthook` adds `lefthook: true` to its `allowBuilds`, so that pnpm runs the install script that downloads the Lefthook binary. It uses the first `pnpm-workspace.yaml` found in the current folder or a parent folder, or creates one in the current folder. Missing items are added to an existing list, and missing entries to an existing mapping; an entry that is already there keeps its value, such as `lefthook: false`. The comments of the file are kept. The file is written before the install, so pnpm hoists the plugins right away. With `--skip-install`, run `pnpm install` afterwards.

`lefthook` writes the Git hooks of the spellbook repository, adapted to the project:

- `pre-commit` fixes and checks the staged files with ESLint (`lint`), Prettier (`fmt`) and CSpell (`lint:spelling`), and `commit-msg` checks the message with Commitlint (`lint:commit`). Each job is added only for a tool named after `init` or already in the dependencies of `package.json`.
- There is no `pre-push` hook: run the full lint and the tests in CI instead.
- `post-merge` and `post-checkout` reinstall the dependencies when the lock file changes.

The commands use the package manager of the project, for example `pnpm exec eslint` or `npx --no eslint`. `init` also adds `"prepare": "lefthook install"` to the scripts of `package.json`, so that the hooks are installed with the dependencies, and runs `lefthook install` after the install.

The packages of every tool are installed with one command. The package manager (pnpm, Yarn, npm or Bun) is detected from the `packageManager` field of `package.json` or from the lock files, and npm is used when none is found. In the root of a pnpm workspace, `-w` is added.

| Option            | Description                                                                                                                                          |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `-f`, `--force`   | Overwrite configuration files that already exist.                                                                                                    |
| `--skip-install`  | Create the files without installing the packages.                                                                                                    |
| `-n`, `--dry-run` | Show what would be installed, created and merged, without changing anything.                                                                         |
| `-a`, `--auto`    | Set up every tool that fits the project without asking: all of them, except `lefthook` outside a Git repository. Cannot be combined with tool names. |
| `-h`, `--help`    | Show the help and exit.                                                                                                                              |

### Dry Run

`--dry-run` (`-n`) goes through the same steps and reports them as `Would install`, `Would create`, `Would merge` or `Would overwrite`, without installing packages, writing files or running `lefthook install`:

```sh
sbx init eslint prettier lefthook --dry-run
```

Merges are computed, so a dry run tells which files would change and which are already up to date. A file that is copied from a package that is not installed yet is reported as created from that package once it is installed. With `--skip-install`, the dry run reports the errors that the real run would have.

### Existing Configuration

`init` never throws away a configuration that you already have.

These files are **merged** with the files of the package when they exist. Your values, comments and formatting are kept, and only what is missing is added:

| File                      | How it is merged                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `.editorconfig`           | Missing sections are added at the end, and missing properties at the end of their section. `root=true` is added first.                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `.vscode/settings.json`   | Deep merge: missing settings are added, objects are merged key by key, and missing array items are added at the end.                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `.vscode/extensions.json` | The same deep merge, so missing recommendations are added after yours.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `lefthook.yml`            | Deep merge: missing hooks and settings are added. Jobs are matched by `name`, and jobs with a new name are added at the end. Jobs named after their tool by earlier versions (`eslint`, `prettier`, `cspell`, `commitlint`) are renamed first, so they are updated instead of added twice. An existing `lefthook.yaml`, `.lefthook.yml` or `.config/lefthook.yml` is merged instead of creating `lefthook.yml`. A file of comments only, like the example that the `lefthook` package writes, is replaced. `cspell` only adds its job, and only to a configuration that exists. |
| `package.json`            | The `prepare` script (`lefthook`) and the `lint:spelling` script (`cspell`) are added if they are missing. Existing scripts are kept.                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `.prettierignore`         | Missing patterns are added at the end, under a `# @famiglio/prettier-config` comment.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |

With `--force`, a merge also replaces the values that differ from the package (for example `indent_size=4` becomes `indent_size=2`). Without it, your values win. Running `init` again changes nothing when the files are up to date.

The other configuration files are kept as they are:

- If the file that `init` would create exists, it is kept. Pass `--force` to overwrite it.
- If the tool is configured in another file, for example `.prettierrc.json`, `eslint.config.ts` or `lefthook.toml`, or in a `package.json` field (`prettier`, `commitlint`), no file is created, even with `--force`.

Each file is reported, followed by a summary. The command exits with code `1` if the install fails, or if a file cannot be created or merged (for example a `settings.json` that is not valid JSON, which is then left unchanged).

`editorconfig`, `prettier` and `vscode` read their files from the installed packages, so with `--skip-install` those packages must already be installed. With `--skip-install`, `lefthook` does not run `lefthook install`: it tells you to run it.

### Output

In a terminal, every `spellbookx` command starts with a banner: the name in big plain ASCII letters, colored with a gradient from purple to lavender, the tagline and the version. It uses the upright `Colossal` figlet font when the terminal is at least 79 columns wide, and the narrower `Big` font otherwise. When the output is not a terminal, for example in a pipe, a file or CI, there is no banner, so `$(sbx --version)` captures only the version.

Messages start with an emoji and are colored with [chalk](https://github.com/chalk/chalk): 📦 install, ✨ created, 🔀 merged, ♻️ overwritten, 👌 already up to date, ⏭️ skipped, ❌ error. Colors are turned off when the output is not a terminal, or when `NO_COLOR` is set. Set `FORCE_COLOR=1` to keep them.

## Use It From Code

The package exports the `run` function that the commands call. It takes the arguments and returns the exit code:

```ts
import { run } from '@famiglio/sbx';

const exitCode = run(['init', 'eslint', '--skip-install']);
```

Pass a context as the second argument to choose the working folder (`cwd`), collect the output (`stdout`, `stderr`), replace the way programs are run (`exec`) and set the colors (`chalk`). The tool definitions are exported as `TOOLS`, the mergers as `mergeJson`, `mergeYaml`, `mergeLefthook`, `mergeEditorconfig` and `createLinesMerge`, the Lefthook builders as `buildLefthookConfig` and `buildSpellingHook`, the banner as `formatBanner` and `printBanner`, and the pnpm settings helpers as `mergePnpmSettings` and `combinePnpmSettings`.

## Requirements

Node.js 26 or later.

## License

This project is open-source software licensed under the [MIT License](https://github.com/famiglio/spellbook/blob/main/LICENSE).
