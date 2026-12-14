# Architecture

Spellbook is a pnpm workspace and Turborepo monorepo of 9 shareable `@famiglio/*` developer-experience packages and their companion agent skills. The root workspace consumes its own packages via `workspace:*`, so building `packages/*` compiles the exact linter, formatter, spell-check, and commit configurations that check this repository.

## Repository layout

| Path                                                                         | What it holds                                                                                                                                          |
| ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [`packages/`](../packages/)                                                  | Published `@famiglio/*` configuration packages, plugins, and shared helpers                                                                            |
| [`skills/`](../skills/)                                                      | Companion agent skills (`spellbook-*`) following the [Agent Skills specification](https://agentskills.io/specification)                                |
| [`scripts/`](../scripts/)                                                    | Repository maintenance scripts (`review-workspace.ts` and `apply-release-environments.ts`); the other maintenance commands come from `@famiglio/rites` |
| [`docs/`](./README.md)                                                       | Repository guides, integration docs, and adopted Famiglio standards in [`docs/standards/`](./standards/README.md)                                      |
| [`.github/`](../.github/)                                                    | CI workflows, issue forms, pull request template, branch ruleset, and Renovate configuration                                                           |
| [`.coderabbit.yaml`](../.coderabbit.yaml), [`.coderabbit/`](../.coderabbit/) | CodeRabbit v3 review configuration and path-scoped review instructions                                                                                 |
| [`.config/`](../.config/)                                                    | CSpell (`cspell.yaml`, `project-words.txt`) and Lefthook (`lefthook.yml`) configs                                                                      |
| [`.changeset/`](../.changeset/)                                              | Changesets release configuration and pending release notes                                                                                             |
| [`.vscode/`](../.vscode/)                                                    | Recommended VS Code settings and extensions kept in sync with `@famiglio/ide-config`                                                                   |

## Packages and dependency graph

Shared tool versions live in the `catalog:` of [`pnpm-workspace.yaml`](../pnpm-workspace.yaml) ([DP-4](./standards/dependencies.md)). The workspace splits into two groups:

### Compiled TypeScript packages

These 6 packages compile to `dist/` using `@famiglio/typescript-config` and run unit tests with Vitest:

| Package                       | Role                                                                               | Workspace dependencies    |
| ----------------------------- | ---------------------------------------------------------------------------------- | ------------------------- |
| `@famiglio/shared-spells`     | Shared ignore patterns, import groups, commit types, and workspace scope discovery | None                      |
| `@famiglio/commitlint-config` | Conventional Commits rules and prompt settings                                     | `@famiglio/shared-spells` |
| `@famiglio/cspell-config`     | Multi-language CSpell configs and dictionaries                                     | `@famiglio/shared-spells` |
| `@famiglio/cz-config`         | Interactive `czg` commit prompt with workspace scopes                              | `@famiglio/shared-spells` |
| `@famiglio/eslint-plugin`     | Flat ESLint configs for JS, TS, JSON, Markdown, CSS, shell, and Next.js            | `@famiglio/shared-spells` |
| `@famiglio/prettier-config`   | Prettier presets and file-type overrides                                           | `@famiglio/shared-spells` |

### Static, preset, and config packages

These 3 packages ship configuration assets or presets directly without a build step:

- `@famiglio/ide-config` — shareable `.editorconfig`, and `.vscode/settings.json` and `.vscode/extensions.json` in its `vscode/` folder
- `@famiglio/git-config` — shareable `.gitignore`, `.gitattributes`, and OS-specific `.gitconfig*` files
- `@famiglio/typescript-config` — `tsconfig` presets for Node.js, React, Next.js, Astro, SvelteKit, and Cloudflare Workers, verified with Vitest compile tests against both TypeScript 6 and TypeScript 7

## Build, quality, and test pipeline

- **Self-hosting builds:** Root scripts run ESLint, Prettier, CSpell, and Commitlint using `@famiglio/*` loaded from `dist/`. Run `pnpm build` after cloning or modifying a workspace package ([turbo.json](../turbo.json)).
- **Dual TypeScript setup:** In [`pnpm-workspace.yaml`](../pnpm-workspace.yaml), `typescript` aliases `@typescript/typescript6` (used by `typescript-eslint`, per [QC-5](./standards/quality-checks.md)), while `@typescript/native` aliases TypeScript 7 beta.
- **Git hooks:** [`.config/lefthook.yml`](../.config/lefthook.yml) runs `pre-commit` on staged files only (`build` when needed, `eslint --fix`, `prettier --write`, `cspell`), `commit-msg` (`commitlint`), and `post-merge`/`post-checkout` installs when `pnpm-lock.yaml` changes ([QC-11](./standards/quality-checks.md), [QC-12](./standards/quality-checks.md)).
- **CI workflows:** [`.github/workflows/`](../.github/workflows/) splits checks into `check-code-quality.yml`, `test.yml`, `check-pr-title.yml`, and `check-workflows.yml` ([CI-1](./standards/continuous-integration.md)–[CI-12](./standards/continuous-integration.md)). `release-packages.yml` opens the version pull request and publishes to npm after a person's approval ([docs/releasing.md](./releasing.md), [CI-7](./standards/continuous-integration.md)).

## Companion skills and standards

- **Skills ([`skills/`](../skills/)):** Every package has a matching `spellbook-*` skill containing installation steps, references, templates (`assets/`), and helper scripts (`scripts/`).
- **Standards ([`docs/standards/`](./standards/README.md)):** Unchanged copies of the Famiglio standards adopted from `famiglio/rede` ([AG-7](./standards/ai-agents.md)). Never edit copied standards directly; record any project departure in a `*.local.md` file or an ADR ([AG-8](./standards/ai-agents.md)).
- **Agent entry point ([`AGENTS.md`](../AGENTS.md)):** Imported by [`CLAUDE.md`](../CLAUDE.md) and [`GEMINI.md`](../GEMINI.md) so every coding agent follows the same rules ([AG-1](./standards/ai-agents.md), [AG-5](./standards/ai-agents.md)).
