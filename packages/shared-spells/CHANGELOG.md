# @famiglio/shared-spells

## 8.0.0

No changes in this release.

## 7.0.0

### Minor Changes

- [#127](https://github.com/famiglio/spellbook/pull/127) [`329f989`](https://github.com/famiglio/spellbook/commit/329f9897ea7a50480dbecd4fd4d48e9098d90f84) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Each package now publishes its companion agent skill in `skills/`. Run `npx skills sync -y` in a project to link the skill of the version that it installs. `npx skills add famiglio/spellbook` still works, and `npx skills update` moves an installed skill to its new path by itself.

## 6.0.0

### Major Changes

- [#99](https://github.com/famiglio/spellbook/pull/99) [`28da378`](https://github.com/famiglio/spellbook/commit/28da378f51a2449a7edf7d90de45a8aa2a034d58) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Check the files that people write. The shared ignores now have only files that tools generate or download, so ESLint, CSpell and Prettier also check:
  
  - the instructions and settings of AI agents, such as `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `.github/instructions/`, `.claude/`, `.cursor/` and `.agents/`. Installed skills (`.agents/skills/`) and plugins are still ignored;
  - changesets, but not the `README.md` and `config.json` of `.changeset/`;
  - `.vscode/`, `.devcontainer/`, `.docker/`, `.editorconfig`, `.babelrc` and the Prettier configuration files;
  - `.d.ts` files outside the build outputs, except `next-env.d.ts` and `worker-configuration.d.ts`;
  - `.cargo/config.toml`, `go.work`, and Handlebars and Mustache templates.
  
  `@famiglio/eslint-plugin` reads Dev Container files as JSON with comments. `@famiglio/prettier-config/prettierignore` no longer exports `prettierExceptions`, because no pattern needs an exception: copy `.prettierignore` again.
  
  The tools can report new problems in these files. To skip one again, add it to the ignores of your project.

- [#89](https://github.com/famiglio/spellbook/pull/89) [`838f175`](https://github.com/famiglio/spellbook/commit/838f1756f146a02bc05b5e1242b1104c70451611) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Require Node.js 26 or later. Every package now declares `engines.node: ">=26"`, so the package manager warns on an older Node.js at install time, instead of the configurations failing later when a tool loads them. Upgrade Node.js to 26 before you update.

### Minor Changes

- [#88](https://github.com/famiglio/spellbook/pull/88) [`40830d2`](https://github.com/famiglio/spellbook/commit/40830d273360ed2ee3f8fdc2fa37b2a8815ed576) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Accept any commit scope when no workspace package is found, and allow extra scopes.
  
  - `@famiglio/commitlint-config` turns `scope-enum` off when it finds no workspace package, as in a single-package repository or when the package manager cannot run. Before, only `release` was allowed there, so `fix(api): …` was rejected without saying why. `@famiglio/cz-config` then lets you type any scope.
  - Both packages export `createConfig({ scopes, cwd })`, which adds scopes such as `docs` or `deps` to the workspace package names: `export default createConfig({ scopes: ['docs'] });`. The default exports stay the same.
  - `@famiglio/shared-spells/workspace-scopes` exports `hasWorkspaceScopes` and `createWorkspaceScopes({ cwd, extraScopes })`.

### Patch Changes

- [#83](https://github.com/famiglio/spellbook/pull/83) [`a71b758`](https://github.com/famiglio/spellbook/commit/a71b75894a15abb6b7ba8a7ecd70f8cadd8d3ce0) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Sort imports into the right groups. A name in an import group now matches only that package and its subpaths: `fs` matches `fs` and `fs/promises`, but no longer `fs-extra`, and `react` no longer matches `react-hook-form`. Type imports stay in the group of their package. Names that end with `-`, `/` or `:`, such as `expo-`, `@/` or `node:`, still match every import that starts with them.
  
  The `backendMiddlewares` group of `@famiglio/shared-spells` now has `pino` too, next to `pino-`.
  
  Packages that only started with a listed name, such as `fs-extra`, `netlify` or `react-hook-form`, move to the third-party group. Run `eslint --fix` once to sort the imports again.

- [#95](https://github.com/famiglio/spellbook/pull/95) [`f1878df`](https://github.com/famiglio/spellbook/commit/f1878df930f1074e59149afb94381722f8edf243) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Correct descriptions that did not match the packages. `@famiglio/git-config` has settings, aliases, attributes and ignore patterns, and no Git hooks. The comments of the `jsonc` and `editorconfig` overrides of `@famiglio/prettier-config`, and the examples of `getScopeDescription` in `@famiglio/shared-spells`, now say what the code does.

- [#84](https://github.com/famiglio/spellbook/pull/84) [`4cb5875`](https://github.com/famiglio/spellbook/commit/4cb587515b276014a810b040b16dcc915ef9bcc9) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Stop ignoring folders named `env`, `build` and `out`. They are common names of source folders, such as `src/env/` for the settings module, and the shared ignores hid them from ESLint, CSpell and Prettier with no warning. The tools still read `.gitignore`, so list your real build outputs and virtual environments there.

## 5.2.0

No changes in this release.

## 5.1.1

No changes in this release.

## 5.1.0

No changes in this release.

## 5.0.0

### Patch Changes

- [#8](https://github.com/famiglio/spellbook/pull/8) [`ca7c022`](https://github.com/famiglio/spellbook/commit/ca7c0220c13f16647637ac0cc17b91dc032aaf9f) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Remove `@sbx/` from the `monorepo` import group: no spellbook package uses that scope any more.

## 4.0.0

No changes in this release.

## 3.0.0

No changes in this release.

## 2.0.0

### Major Changes

- chore(release): automated major release bump

## 1.1.1

### Patch Changes

- chore(release): automated patch release bump

## 1.1.0

### Minor Changes

- chore(release): automated minor release bump

## 1.0.4

### Patch Changes

- chore(release): automated patch release bump

## 1.0.3

### Patch Changes

- chore(release): automated patch release bump

## 1.0.2

### Patch Changes

- chore(release): automated patch release bump

## 1.0.1

### Patch Changes

- chore(release): automated patch release bump
