# Architecture

How spellbook is built: what it holds, how the packages and skills fit together, which invariants must hold, and which checks keep it clean. Update this page in the same change as the structure it describes.

## Parts

Spellbook packages Famiglio's shared developer configurations and utilities as npm packages and companion agent skills. Each part has one main reader:

| Part      | Path                 | For                | Holds                                                                            |
| --------- | -------------------- | ------------------ | -------------------------------------------------------------------------------- |
| Packages  | `packages/`          | Projects and tools | Nine public `@famiglio/*` packages for linting, formatting, types, Git, and IDEs |
| Skills    | `packages/*/skills/` | Coding agents      | Nine companion skills (one per package) following the Agent Skills specification |
| Standards | `docs/standards/`    | People and agents  | Unchanged copies of the Famiglio conventions adopted from `famiglio/rede`        |

## Packages and dependency graph

The nine public packages fall into two groups:

- **Compiled TypeScript packages (6):** `@famiglio/shared-spells`, `@famiglio/eslint-plugin`, `@famiglio/prettier-config`, `@famiglio/cspell-config`, `@famiglio/commitlint-config`, and `@famiglio/cz-config`. Each compiles ES modules and `.d.ts` files from `src/` to `dist/` with `@typescript/native` (`tsc -p tsconfig.build.json`).
- **Static preset and asset packages (3):** `@famiglio/typescript-config` (layered `tsconfig` JSON presets), `@famiglio/ide-config` (`.editorconfig` and VS Code files), and `@famiglio/git-config` (`gitconfig*`, `gitattributes`, and `gitignore`, without the dot because they are only a reference). They ship static files with no build step.

Dependencies flow one way. Every compiled configuration package depends on `@famiglio/shared-spells` at runtime and `@famiglio/typescript-config` during development, and the repository consumes its own built packages at the root:

```mermaid
flowchart LR
  shared["@famiglio/shared-spells"] --> eslint["@famiglio/eslint-plugin"]
  shared --> prettier["@famiglio/prettier-config"]
  shared --> cspell["@famiglio/cspell-config"]
  shared --> commitlint["@famiglio/commitlint-config"]
  shared --> cz["@famiglio/cz-config"]

  ts["@famiglio/typescript-config"] -. dev .-> shared
  ts -. dev .-> eslint
  ts -. dev .-> prettier
  ts -. dev .-> cspell
  ts -. dev .-> commitlint
  ts -. dev .-> cz

  ide["@famiglio/ide-config"]
  git["@famiglio/git-config"]

  eslint & prettier & cspell & commitlint & cz & ts --> root["Root configs and Git hooks (from dist/)"]
```

## Invariants

These rules keep the monorepo predictable across changes:

- **Self-hosting from `dist/`.** Root tool configs (`eslint.config.mjs`, `prettier.config.mjs`, `.config/cspell.yaml`, `commitlint.config.mjs`, `cz.config.mjs`) and Lefthook hooks import workspace packages from their built `dist/` folders. Run `pnpm build` after cloning or changing files in `packages/`. The `pre-commit` and `commit-msg` hooks rebuild automatically when `dist/` is missing or `packages/` has staged changes.
- **One-way package dependencies.** Workspace runtime dependencies only point to `@famiglio/shared-spells`, and dev-time TypeScript presets only point to `@famiglio/typescript-config`. Packages never form cycles.
- **One shared dependency catalog.** Shared dependency versions live in `pnpm-workspace.yaml` under `catalog:`, the wider ranges that the published packages accept as peers live under `catalogs.peers` (used as `catalog:peers`, and left alone by Renovate), workspace references use `workspace:*`, and build scripts are restricted with `allowBuilds`. Nothing is hoisted for Prettier: `@famiglio/prettier-config` lists its plugins by absolute path.
- **Lockstep versioning.** `.changeset/config.json` places all nine public packages in one `fixed` group. Every release shares a single version number and one Git tag (`v<version>`).
- **One source for the Prettier ignores.** `packages/prettier-config/src/prettierignore.ts` is the source of `assets/.prettierignore`, which `pnpm build` writes, and `pnpm sync:fix` copies that file to the root. Never edit either copy by hand.
- **One companion skill per package.** Each package in `packages/<name>` has a matching skill in `packages/<name>/skills/spellbook-<verb>-<object>/SKILL.md`, named as [Skills](docs/standards/skills.md) says, such as `spellbook-configure-eslint` for `eslint-plugin`; [the list of the skills](docs/skills.md) maps each skill to its package. The package publishes its skill (`skills/**` in `files`), so `npx skills sync` gives a project the skill of the version that it installs. `.claude-plugin/marketplace.json` lists the skill folders, so that `npx skills add famiglio/spellbook` finds them at that depth. Update the skill and the package `README.md` in the same pull request when package behavior changes.
- **One source for the config files.** The files that a skill adds to a project, such as `eslint.config.mjs`, live in `packages/<name>/assets/`. The skill copies them from `node_modules/@famiglio/<name>/assets/` and never repeats their text. The skill of `@famiglio/git-config` is the exception: it only shows its files and explains how to use them, because Git settings belong to the user. `pnpm validate:skill-assets` checks it. ESLint, Prettier and CSpell also find the config file in an `assets/` folder, and use it for the files next to it, so it must work there too.
- **Read-only adopted standards.** Files in `docs/standards/*.md` are unchanged copies from `famiglio/rede` and are excluded from ESLint and CSpell. Record any project-specific departure in `docs/standards/<standard>.local.md`.

## Task orchestration

Two layers run tasks across the repository:

- **Turborepo (`turbo.json`)** schedules package-level tasks in dependency order: `build` (`dependsOn: ["^build"]`, outputs `dist/**`), `lint:types`, `test`, `test:coverage` (outputs `coverage/**`), and `preview:pack`.
- **Root `package.json`** runs cross-repository checks (`eslint`, `cspell`, `prettier`, config validators, and skill validation) and the shared maintenance commands through `@famiglio/rites`: `pnpm sync:fix` copies the shared files (root `LICENSE` into `packages/*`, and `.gitattributes` and `.prettierignore` from their package assets), `pnpm sync:version` checks the Node.js and pnpm versions, and `pnpm start:release` starts a release.

## Repository layout

| Path                                           | What it holds                                                                                                                |
| ---------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `README.md`                                    | Project overview, list of packages, agent skills install, and quick start                                                    |
| `CONTRIBUTING.md`                              | Full setup guide, workflow, release process, scripts table, and Git hooks                                                    |
| `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`          | Instructions for AI agents and the list of adopted standards with their `rede` version                                       |
| `CODE_OF_CONDUCT.md`, `SECURITY.md`, `LICENSE` | Community code of conduct, private vulnerability policy, and MIT license                                                     |
| `packages/`                                    | The nine published `@famiglio/*` workspace packages                                                                          |
| `.claude-plugin/marketplace.json`              | The list of the skill folders in `packages/*/skills/`, which `npx skills add famiglio/spellbook` reads                       |
| `assets/`                                      | The logo, as JPEG, and the banner of the `README.md`                                                                         |
| `docs/standards/`                              | Adopted Famiglio standards from `famiglio/rede`                                                                              |
| `.github/workflows/`                           | CI check workflows, and the release and publish workflows                                                                    |
| `.github/ISSUE_TEMPLATE/`                      | Plan, task, bug report, and feature request issue forms; the pull request template sits beside this folder                   |
| `.github/rulesets/`                            | Rulesets for `main` and the `v*` tags, applied to GitHub by a maintainer                                                     |
| `.github/renovate.json5`                       | Weekly Renovate configuration for dependencies and pinned GitHub Actions                                                     |
| `.github/dependabot.yml`                       | Titles of the Dependabot security updates; its version updates are off, because Renovate opens them                          |
| `.coderabbit.yaml`                             | CodeRabbit v3 configuration mapping repository files to `ARCHITECTURE.md` and `docs/standards/`                              |
| `.changeset/`                                  | Changesets configuration (fixed versioning) and pending release notes                                                        |
| `.config/`                                     | Lefthook Git hooks (`lefthook.yml`), CSpell config (`cspell.yaml`), and project dictionary (`cspell/project-words.txt`)      |
| `.vscode/`                                     | Shared editor settings and recommended extensions                                                                            |
| `.claude/settings.json`                        | Claude Code marketplace and `rede@famiglio` plugin registration                                                              |
| `package.json`                                 | Root scripts, workspace dev dependencies, `engines.node`, and pinned `packageManager` (updated with `sync:fix:version:pnpm`) |
| `pnpm-workspace.yaml`                          | Workspace glob, shared dependency catalog, peers catalog, `allowBuilds`, and release delay exclusions                        |
| `turbo.json`                                   | Turborepo task graph and cache outputs                                                                                       |
| `.nvmrc`                                       | Exact Node.js version for local development and CI (updated with `sync:fix:version:node`)                                    |
| `eslint.config.mjs`, `prettier.config.mjs`     | Root ESLint flat config and Prettier config (dogfooded from workspace packages)                                              |
| `commitlint.config.mjs`, `cz.config.mjs`       | Commit message rules and interactive commit prompt (dogfooded from workspace packages)                                       |

## Checks

The same tools run locally before each commit and in CI on GitHub:

| When        | What runs                                                                                                          | Defined in                                        |
| ----------- | ------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------- |
| On a commit | Rebuilds `dist/` when needed; ESLint, Prettier, and CSpell check staged files; Commitlint checks the message       | `.config/lefthook.yml`                            |
| On GitHub   | `pnpm build`, `pnpm lint`, `pnpm lint:spelling`, `pnpm lint:types`, `pnpm fmt`, then `pnpm sync:fix` with no diff  | `.github/workflows/check-code-quality.yml`        |
| On GitHub   | `pnpm build`, then `pnpm test:coverage` (packages)                                                                 | `.github/workflows/test-coverage.yml`             |
| On GitHub   | Commitlint on the pull request title and every commit in the pull request                                          | `.github/workflows/check-pr-title.yml`            |
| On GitHub   | `actionlint` and `zizmor` on the workflow files                                                                    | `.github/workflows/check-workflows.yml`           |
| On GitHub   | Each `validate:config:*` script (CodeRabbit, Lefthook, and Renovate configs)                                       | `.github/workflows/validate-configs.yml`          |
| On GitHub   | `pnpm validate:skills` on `packages/*/skills/**`, then `pnpm validate:skill-assets`                                | `.github/workflows/validate-skills.yml`           |
| On GitHub   | Snyk Agent Scan on each `SKILL.md`, with the `SNYK_TOKEN` secret; not on the pull requests of forks and Dependabot | `.github/workflows/check-skill-security.yml`      |
| On GitHub   | Socket Firewall on every package of `pnpm-lock.yaml`, to find malicious ones                                       | `.github/workflows/check-dependency-security.yml` |

Two more workflows make the releases. Every Wednesday, or with `pnpm start:release`, `.github/workflows/release-packages.yml` opens the version pull request when changesets exist. After its merge, the same workflow creates the tag and the GitHub release. The tag starts `.github/workflows/publish-npm.yml`, which packs the packages and, after a maintainer approves the `npm` environment, publishes the same tarballs. [Contributing](CONTRIBUTING.md#release-a-new-version) describes the full release flow.

- **ESLint** checks JavaScript, TypeScript, JSON, Markdown, CSS, and shell files, and reports Prettier mismatches.
- **Prettier** formats those files and additional formats such as YAML, TOML, XML, INI, and `.properties`.
- **CSpell** checks spelling across code and documentation against `.config/cspell/project-words.txt`.

The [ruleset of `main`](.github/rulesets/protect-default-branch.json) requires the six pull request jobs by their exact names: **Code quality**, **Test coverage**, **Configs**, **Validate Skills**, **PR title**, and **Workflows**. **Skill security** and **Dependency security** are not required, because they depend on the services of Snyk and Socket. Every job that installs the dependencies with `setup-pnpm` also goes through Socket Firewall, which checks only the packages that are not in the pnpm cache. If Socket does not work and blocks the jobs, set `firewall: false` in `setup-pnpm` for a while. When you rename a job, update the ruleset file and GitHub settings together. Renovate updates pinned action SHAs and their version comments automatically.

To run the lint and format checks locally, use `pnpm lint+fmt:check` (and `pnpm lint:spelling` for the spelling), or `pnpm lint+fmt:fix` to apply automatic fixes.
