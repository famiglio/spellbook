---
id: tooling
name: Tooling Config Reviews
paths:
  - 'eslint.config.mjs'
  - 'prettier.config.mjs'
  - '.config/cspell.yaml'
  - 'commitlint.config.mjs'
  - 'cz.config.mjs'
  - '.config/lefthook.yml'
  - 'turbo.json'
  - 'pnpm-workspace.yaml'
---

Changes to tooling configuration affect every commit and every project created from the template.

## Files

- `eslint.config.mjs` / `packages/eslint-plugin/` — ESLint flat config and custom plugin
- `prettier.config.mjs` / `packages/prettier-config/` — Prettier config
- `.config/cspell.yaml` / `packages/cspell-config/` — CSpell config
- `commitlint.config.mjs` / `packages/commitlint-config/` — Commitlint config
- `cz.config.mjs` / `packages/cz-config/` — czg config
- `.config/lefthook.yml` / `packages/commitlint-config/assets/lefthook.yml` — Lefthook hooks
- `turbo.json` — Turborepo config
- `pnpm-workspace.yaml` — pnpm workspace and catalog

## Rules

- **Shared configs first**: Extend `@famiglio/eslint-config`, `@famiglio/prettier-config`, `@famiglio/cspell-config`, `@famiglio/typescript-config` presets. Put project changes after (QC-3).
- **No TypeScript 7 for ESLint**: Use TypeScript 6 until `typescript-eslint` supports TS 7 (QC-5).
- **Lock file with every manifest change**: `DP-2`. Run `pnpm install --frozen-lockfile` in CI.
- **Catalog for shared versions**: Use `catalog:` in `pnpm-workspace.yaml` (DP-4, MR-2).
- **Workspace protocol**: Reference internal packages with `workspace:*` (MR-5).
- **Script naming**: `action[:target][:modifier]`, lowercase, `:` between parts, `-` inside (NM-7).
  - `check` reads only, fails on errors
  - `fix` changes files
  - `watch` keeps running (NM-8)
- **Lint grouping**: `lint:` for static checks, `fmt:` for formatting, `lint+fmt:check` runs both (NM-9, NM-10).
- **Turborepo outputs**: List files each task writes in `outputs`. Use `[]` for tasks that write nothing. Turn off cache for tasks that change source files (MR-9).
- **No `--force` for cache**: Fix `inputs` or `outputs` instead (MR-10).

## High-Risk Changes

- Adding/removing ESLint rules that change error/warning levels.
- Changing Prettier options that reformat the entire codebase.
- Modifying commitlint `type-enum` or `scope-enum`.
- Changing `pnpm-workspace.yaml` catalog versions.
- Modifying Lefthook hook stages or commands.
