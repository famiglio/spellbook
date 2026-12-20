# Architecture

How spellbook is built: what it holds, how the packages and skills fit together, which invariants must hold, and which checks keep it clean. Update this page in the same change as the structure it describes.

## Parts

Spellbook packages Famiglio's shared developer configurations and utilities as npm packages and companion agent skills. Each part has one main reader:

| Part      | Path              | For                | Holds                                                                            |
| --------- | ----------------- | ------------------ | -------------------------------------------------------------------------------- |
| Packages  | `packages/`       | Projects and tools | Nine public `@famiglio/*` packages for linting, formatting, types, Git, and IDEs |
| Skills    | `skills/`         | Coding agents      | Nine companion skills (one per package) following the Agent Skills specification |
| Scripts   | `scripts/`        | Maintainers and CI | Tested TypeScript scripts run directly by Node.js to sync files and check rules  |
| Standards | `docs/standards/` | People and agents  | Unchanged copies of the Famiglio conventions adopted from `famiglio/rede`        |

## Packages and dependency graph

The nine public packages fall into two groups:

- **Compiled TypeScript packages (6):** `@famiglio/shared-spells`, `@famiglio/eslint-plugin`, `@famiglio/prettier-config`, `@famiglio/cspell-config`, `@famiglio/commitlint-config`, and `@famiglio/cz-config`. Each compiles ES modules and `.d.ts` files from `src/` to `dist/` with `@typescript/native` (`tsc -p tsconfig.build.json`).
- **Static preset and asset packages (3):** `@famiglio/typescript-config` (layered `tsconfig` JSON presets), `@famiglio/ide-config` (`.editorconfig` and VS Code files), and `@famiglio/git-config` (`.gitconfig*`, `.gitattributes`, and `.gitignore`). They ship static files with no build step.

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
- **One shared dependency catalog.** Shared dependency versions live in `pnpm-workspace.yaml` under `catalog:`, the wider ranges that the published packages accept as peers live under `catalogs.peers` (used as `catalog:peers`, and left alone by Renovate), workspace references use `workspace:*`, build scripts are restricted with `allowBuilds`, and `publicHoistPattern` hoists Prettier plugins so Prettier resolves them across the workspace.
- **Lockstep versioning.** `.changeset/config.json` places all nine public packages in one `fixed` group. Every release shares a single version number and one Git tag (`v<version>`).
- **One source for the Prettier ignores.** `packages/prettier-config/src/prettierignore.ts` is the source of `assets/.prettierignore`, which `pnpm build` writes, and `pnpm sync:fix` copies that file to the root. Never edit either copy by hand.
- **One companion skill per package.** Each package in `packages/<name>` has a matching skill in `skills/spellbook-<name>/SKILL.md`. Update the skill and the package `README.md` in the same pull request when package behavior changes.
- **Read-only adopted standards.** Files in `docs/standards/*.md` are unchanged copies from `famiglio/rede` and are excluded from ESLint and CSpell. Record any project-specific departure in `docs/standards/<standard>.local.md`.

## Task orchestration

Two layers run tasks across the repository:

- **Turborepo (`turbo.json`)** schedules package-level tasks in dependency order: `build` (`dependsOn: ["^build"]`, outputs `dist/**`), `lint:types`, `test`, `test:coverage` (outputs `coverage/**`), and `preview:pack`.
- **Root `package.json`** runs cross-repository checks (`eslint`, `cspell`, `prettier`, root `tsc`, Vitest for `scripts/`, config validators, and skill validation) and file synchronization via `scripts/fcp.ts` (`pnpm sync` checks, and `pnpm sync:fix` copies, root `LICENSE` into `packages/*`, and `packages/git-config/.gitattributes` and `packages/prettier-config/assets/.prettierignore` to the root).

## Repository layout

| Path                                           | What it holds                                                                                                                   |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `README.md`                                    | Project overview, list of packages, agent skills install, and quick start                                                       |
| `CONTRIBUTING.md`                              | Full setup guide, workflow, release process, scripts table, and Git hooks                                                       |
| `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`          | Instructions for AI agents and the list of adopted standards with their `rede` version                                          |
| `CODE_OF_CONDUCT.md`, `SECURITY.md`, `LICENSE` | Community code of conduct, private vulnerability policy, and MIT license                                                        |
| `packages/`                                    | The nine published `@famiglio/*` workspace packages                                                                             |
| `skills/`                                      | The nine companion agent skills and their [overview](skills/README.md)                                                          |
| `scripts/`                                     | Native-TypeScript maintenance and validation scripts, their tests, and shared helpers in `scripts/lib/`                         |
| `docs/standards/`                              | Adopted Famiglio standards from `famiglio/rede`                                                                                 |
| `.github/workflows/`                           | CI check workflows, and the release and publish workflows                                                                       |
| `.github/ISSUE_TEMPLATE/`                      | Plan, task, bug report, and feature request issue forms; the pull request template sits beside this folder                      |
| `.github/rulesets/`                            | Branch protection ruleset for `main`, applied to GitHub by a maintainer                                                         |
| `.github/renovate.json5`                       | Weekly Renovate configuration for dependencies and pinned GitHub Actions                                                        |
| `.coderabbit.yaml`                             | CodeRabbit v3 configuration mapping repository files to `ARCHITECTURE.md` and `docs/standards/`                                 |
| `.changeset/`                                  | Changesets configuration (fixed versioning) and pending release notes                                                           |
| `.config/`                                     | Lefthook Git hooks (`lefthook.yml`), CSpell config (`cspell.yaml`), and project dictionary (`cspell/project-words.txt`)         |
| `.vscode/`                                     | Shared editor settings and recommended extensions                                                                               |
| `.claude/settings.json`                        | Claude Code marketplace and `rede@famiglio` plugin registration                                                                 |
| `package.json`                                 | Root scripts, workspace dev dependencies, `engines.node`, and pinned `packageManager` (updated with `sync:fix:version:pnpm`)    |
| `pnpm-workspace.yaml`                          | Workspace glob, shared dependency catalog, peers catalog, `allowBuilds`, release delay exclusions, and Prettier plugin hoisting |
| `turbo.json`                                   | Turborepo task graph and cache outputs                                                                                          |
| `.nvmrc`                                       | Exact Node.js version for local development and CI (updated with `sync:fix:version:node`)                                       |
| `eslint.config.mjs`, `prettier.config.mjs`     | Root ESLint flat config and Prettier config (dogfooded from workspace packages)                                                 |
| `commitlint.config.mjs`, `cz.config.mjs`       | Commit message rules and interactive commit prompt (dogfooded from workspace packages)                                          |
| `tsconfig.json`, `vitest.config.ts`            | TypeScript and Vitest configuration for root `scripts/`                                                                         |

## Checks

The same tools run locally before each commit and in CI on GitHub:

| When        | What runs                                                                                                    | Defined in                                 |
| ----------- | ------------------------------------------------------------------------------------------------------------ | ------------------------------------------ |
| On a commit | Rebuilds `dist/` when needed; ESLint, Prettier, and CSpell check staged files; Commitlint checks the message | `.config/lefthook.yml`                     |
| On GitHub   | `pnpm build`, `pnpm lint`, `pnpm lint:spelling`, `pnpm lint:types`, `pnpm fmt`, then `pnpm sync`             | `.github/workflows/check-code-quality.yml` |
| On GitHub   | `pnpm build`, then `pnpm test:coverage` (packages and `scripts/`)                                            | `.github/workflows/test-coverage.yml`      |
| On GitHub   | Commitlint on the pull request title and every commit in the pull request                                    | `.github/workflows/check-pr-title.yml`     |
| On GitHub   | `actionlint` and `zizmor` on the workflow files                                                              | `.github/workflows/check-workflows.yml`    |
| On GitHub   | Each `validate:config:*` script (CodeRabbit, Lefthook, and Renovate configs)                                 | `.github/workflows/validate-configs.yml`   |
| On GitHub   | `pnpm validate:skills` on `skills/**`                                                                        | `.github/workflows/validate-skills.yml`    |

Two more workflows make the releases. Every Wednesday, or with `pnpm start:release`, `.github/workflows/release-packages.yml` opens the version pull request when changesets exist. After its merge, the same workflow creates the tag and the GitHub release. The tag starts `.github/workflows/publish-npm.yml`, which publishes the packages after a maintainer approves the `npm` environment. [Contributing](CONTRIBUTING.md#release-a-new-version) describes the full release flow.

- **ESLint** checks JavaScript, TypeScript, JSON, Markdown, CSS, and shell files, and reports Prettier mismatches.
- **Prettier** formats those files and additional formats such as YAML, TOML, XML, INI, and `.properties`.
- **CSpell** checks spelling across code and documentation against `.config/cspell/project-words.txt`.

The [ruleset of `main`](.github/rulesets/protect-default-branch.json) requires the six pull request jobs by their exact names: **Code quality**, **Test coverage**, **Configs**, **Validate Skills**, **PR title**, and **Workflows**. When you rename a job, update the ruleset file and GitHub settings together. Renovate updates pinned action SHAs and their version comments automatically.

To run the lint and format checks locally, use `pnpm lint+fmt:check` (and `pnpm lint:spelling` for the spelling), or `pnpm lint+fmt:fix` to apply automatic fixes.
