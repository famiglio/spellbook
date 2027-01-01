# @famiglio/prettier-config

## 8.0.0

### Patch Changes

- Updated dependencies []:
  - @famiglio/shared-spells@8.0.0

## 7.0.0

### Minor Changes

- [#134](https://github.com/famiglio/spellbook/pull/134) [`f6bbed1`](https://github.com/famiglio/spellbook/commit/f6bbed130c5defa4ed527fb6314ed74eb0185767) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Publish the config file of each tool, such as `eslint.config.mjs` or `tsconfig.json`, in the `assets/` folder of its package. The companion skill now copies the file from `node_modules`, so a project always gets the one of the version that it installs.

- [#127](https://github.com/famiglio/spellbook/pull/127) [`329f989`](https://github.com/famiglio/spellbook/commit/329f9897ea7a50480dbecd4fd4d48e9098d90f84) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Each package now publishes its companion agent skill in `skills/`. Run `npx skills sync -y` in a project to link the skill of the version that it installs. `npx skills add famiglio/spellbook` still works, and `npx skills update` moves an installed skill to its new path by itself.

### Patch Changes

- Updated dependencies [[`329f989`](https://github.com/famiglio/spellbook/commit/329f9897ea7a50480dbecd4fd4d48e9098d90f84)]:
  - @famiglio/shared-spells@7.0.0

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

- [#95](https://github.com/famiglio/spellbook/pull/95) [`f1878df`](https://github.com/famiglio/spellbook/commit/f1878df930f1074e59149afb94381722f8edf243) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Remove `embed` and `prisma` from the exported `plugins` map. No configuration used them, and the package never declared `prettier-plugin-embed` or `prettier-plugin-prisma` as a dependency or a peer. If you used `plugins.embed` or `plugins.prisma`, write the package name instead. To format Prisma schemas, use `prisma format`.

- [#89](https://github.com/famiglio/spellbook/pull/89) [`838f175`](https://github.com/famiglio/spellbook/commit/838f1756f146a02bc05b5e1242b1104c70451611) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Require Node.js 26 or later. Every package now declares `engines.node: ">=26"`, so the package manager warns on an older Node.js at install time, instead of the configurations failing later when a tool loads them. Upgrade Node.js to 26 before you update.

### Minor Changes

- [#90](https://github.com/famiglio/spellbook/pull/90) [`6bf6951`](https://github.com/famiglio/spellbook/commit/6bf695167b757b539ee835207e88d11516d3c4e2) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Load the Prettier plugins and the Commitlint preset with every package manager, with no extra setup.
  
  - `@famiglio/prettier-config` lists each plugin by its absolute path, resolved from the package, so Prettier finds them with pnpm and Yarn Plug'n'Play too. Remove the `publicHoistPattern` lines that you added for these plugins. An optional plugin, such as `prettier-plugin-tailwindcss`, is resolved when your project installs it, and `mergeConfigs` still puts it last.
  - `@famiglio/commitlint-config` extends `@commitlint/config-conventional` by its absolute path, so you no longer need to install it yourself.

### Patch Changes

- [#95](https://github.com/famiglio/spellbook/pull/95) [`f1878df`](https://github.com/famiglio/spellbook/commit/f1878df930f1074e59149afb94381722f8edf243) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Correct descriptions that did not match the packages. `@famiglio/git-config` has settings, aliases, attributes and ignore patterns, and no Git hooks. The comments of the `jsonc` and `editorconfig` overrides of `@famiglio/prettier-config`, and the examples of `getScopeDescription` in `@famiglio/shared-spells`, now say what the code does.

- [#84](https://github.com/famiglio/spellbook/pull/84) [`4cb5875`](https://github.com/famiglio/spellbook/commit/4cb587515b276014a810b040b16dcc915ef9bcc9) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Stop ignoring folders named `env`, `build` and `out`. They are common names of source folders, such as `src/env/` for the settings module, and the shared ignores hid them from ESLint, CSpell and Prettier with no warning. The tools still read `.gitignore`, so list your real build outputs and virtual environments there.

- [#85](https://github.com/famiglio/spellbook/pull/85) [`4fb4700`](https://github.com/famiglio/spellbook/commit/4fb47005ebddf69f2b5b1e57fc68a486961a5fef) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Accept every version of a peer that the packages support, instead of the version that the repository tests with. For example, `@famiglio/prettier-config` asked for exactly `prettier` 3.10.3, and now accepts `^3.7.0`. The others accept `eslint` `^10.4.0`, `cspell` `^10.0.0`, `czg` `^1.3.9` and `@commitlint/cli` `^21.0.0`. Projects on another version no longer get peer warnings, or errors with `strict-peer-dependencies`.
- Updated dependencies [[`a71b758`](https://github.com/famiglio/spellbook/commit/a71b75894a15abb6b7ba8a7ecd70f8cadd8d3ce0), [`28da378`](https://github.com/famiglio/spellbook/commit/28da378f51a2449a7edf7d90de45a8aa2a034d58), [`f1878df`](https://github.com/famiglio/spellbook/commit/f1878df930f1074e59149afb94381722f8edf243), [`40830d2`](https://github.com/famiglio/spellbook/commit/40830d273360ed2ee3f8fdc2fa37b2a8815ed576), [`838f175`](https://github.com/famiglio/spellbook/commit/838f1756f146a02bc05b5e1242b1104c70451611), [`4cb5875`](https://github.com/famiglio/spellbook/commit/4cb587515b276014a810b040b16dcc915ef9bcc9)]:
  - @famiglio/shared-spells@6.0.0

## 5.2.0

### Minor Changes

- [#65](https://github.com/famiglio/spellbook/pull/65) [`ede8433`](https://github.com/famiglio/spellbook/commit/ede8433d0f2bb6363412f03453695f1cca8fe3cc) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Stop ignoring `AGENTS.md`, `CLAUDE.md`, and `GEMINI.md` in `prettierIgnore` and `prettierIgnoreFile`, so that Prettier formats them, as the shipped `assets/.prettierignore` already does. That file is now generated from the same patterns, and `prettierIgnoreFile` has a comment above each group.
  
  To keep ignoring these files, add their names to your `.prettierignore`.

### Patch Changes

- [#56](https://github.com/famiglio/spellbook/pull/56) [`d8a5e91`](https://github.com/famiglio/spellbook/commit/d8a5e9151fc3379d87ba3a3c010ebe9ca375bad7) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Update non-major runtime and peer dependency ranges in the workspace catalog (`@cspell/dict-*`, `@eslint-react/eslint-plugin`, `@next/eslint-plugin-next`, `eslint`, `eslint-plugin-jsdoc`, `prettier`, and `typescript-eslint`).
- Updated dependencies []:
  - @famiglio/shared-spells@5.2.0

## 5.1.1

### Patch Changes

- Updated dependencies []:
  - @famiglio/shared-spells@5.1.1

## 5.1.0

### Patch Changes

- Updated dependencies []:
  - @famiglio/shared-spells@5.1.0

## 5.0.0

### Minor Changes

- [#8](https://github.com/famiglio/spellbook/pull/8) [`ca7c022`](https://github.com/famiglio/spellbook/commit/ca7c0220c13f16647637ac0cc17b91dc032aaf9f) Thanks [@dcdavidev](https://github.com/dcdavidev)! - JSONC files, `tsconfig*.json` files and the JSON files in `.vscode/` now get trailing commas: Prettier formats them with the `jsonc` parser and `trailingComma: 'all'`, and the ESLint JSON configuration accepts trailing commas. Run `pnpm lint+fmt:fix` once after the update to add them.
  
  `@famiglio/eslint-plugin` now exports `configs` and the `ESLintConfig` type from its root. `@famiglio/prettier-config` exports `overrides` and `plugins` from its root, and no longer ignores `AGENTS.md` and `CLAUDE.md`, so Prettier formats them.

### Patch Changes

- Updated dependencies [[`ca7c022`](https://github.com/famiglio/spellbook/commit/ca7c0220c13f16647637ac0cc17b91dc032aaf9f)]:
  - @famiglio/shared-spells@5.0.0

## 4.0.0

### Patch Changes

- [#6](https://github.com/famiglio/spellbook/pull/6) [`d1d5bd9`](https://github.com/famiglio/spellbook/commit/d1d5bd9f211e240b85a231ea6fd04e071c540079) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Update the dependencies:
  
  - `@famiglio/prettier-config` now needs Prettier 3.10.2 as its peer dependency.
  - `@famiglio/cspell-config` now needs CSpell 10.7.0 or later as its peer dependency.
  - `@famiglio/eslint-plugin` uses `eslint-plugin-jsdoc` 65.7.3, `@next/eslint-plugin-next` 16.5.0, `@eslint-react/eslint-plugin` 5.30.8, `@eslint/json` 2.1.2 and `globals` 17.15.0.
- Updated dependencies []:
  - @famiglio/shared-spells@4.0.0

## 3.0.0

### Patch Changes

- Updated dependencies []:
  - @famiglio/shared-spells@3.0.0

## 2.0.0

### Major Changes

- chore(release): automated major release bump

### Patch Changes

- Updated dependencies []:
  - @famiglio/shared-spells@2.0.0

## 1.1.1

### Patch Changes

- chore(release): automated patch release bump
- Updated dependencies []:
  - @famiglio/shared-spells@1.1.1

## 1.1.0

### Minor Changes

- chore(release): automated minor release bump

### Patch Changes

- Updated dependencies []:
  - @famiglio/shared-spells@1.1.0

## 1.0.4

### Patch Changes

- chore(release): automated patch release bump
- Updated dependencies []:
  - @famiglio/shared-spells@1.0.4

## 1.0.3

### Patch Changes

- chore(release): automated patch release bump
- Updated dependencies []:
  - @famiglio/shared-spells@1.0.3

## 1.0.2

### Patch Changes

- chore(release): automated patch release bump
- Updated dependencies []:
  - @famiglio/shared-spells@1.0.2

## 1.0.1

### Patch Changes

- chore(release): automated patch release bump
- Updated dependencies []:
  - @famiglio/shared-spells@1.0.1
