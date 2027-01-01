# @famiglio/commitlint-config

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

- [#89](https://github.com/famiglio/spellbook/pull/89) [`838f175`](https://github.com/famiglio/spellbook/commit/838f1756f146a02bc05b5e1242b1104c70451611) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Require Node.js 26 or later. Every package now declares `engines.node: ">=26"`, so the package manager warns on an older Node.js at install time, instead of the configurations failing later when a tool loads them. Upgrade Node.js to 26 before you update.

### Minor Changes

- [#88](https://github.com/famiglio/spellbook/pull/88) [`40830d2`](https://github.com/famiglio/spellbook/commit/40830d273360ed2ee3f8fdc2fa37b2a8815ed576) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Accept any commit scope when no workspace package is found, and allow extra scopes.
  
  - `@famiglio/commitlint-config` turns `scope-enum` off when it finds no workspace package, as in a single-package repository or when the package manager cannot run. Before, only `release` was allowed there, so `fix(api): …` was rejected without saying why. `@famiglio/cz-config` then lets you type any scope.
  - Both packages export `createConfig({ scopes, cwd })`, which adds scopes such as `docs` or `deps` to the workspace package names: `export default createConfig({ scopes: ['docs'] });`. The default exports stay the same.
  - `@famiglio/shared-spells/workspace-scopes` exports `hasWorkspaceScopes` and `createWorkspaceScopes({ cwd, extraScopes })`.

- [#90](https://github.com/famiglio/spellbook/pull/90) [`6bf6951`](https://github.com/famiglio/spellbook/commit/6bf695167b757b539ee835207e88d11516d3c4e2) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Load the Prettier plugins and the Commitlint preset with every package manager, with no extra setup.
  
  - `@famiglio/prettier-config` lists each plugin by its absolute path, resolved from the package, so Prettier finds them with pnpm and Yarn Plug'n'Play too. Remove the `publicHoistPattern` lines that you added for these plugins. An optional plugin, such as `prettier-plugin-tailwindcss`, is resolved when your project installs it, and `mergeConfigs` still puts it last.
  - `@famiglio/commitlint-config` extends `@commitlint/config-conventional` by its absolute path, so you no longer need to install it yourself.

### Patch Changes

- [#85](https://github.com/famiglio/spellbook/pull/85) [`4fb4700`](https://github.com/famiglio/spellbook/commit/4fb47005ebddf69f2b5b1e57fc68a486961a5fef) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Accept every version of a peer that the packages support, instead of the version that the repository tests with. For example, `@famiglio/prettier-config` asked for exactly `prettier` 3.10.3, and now accepts `^3.7.0`. The others accept `eslint` `^10.4.0`, `cspell` `^10.0.0`, `czg` `^1.3.9` and `@commitlint/cli` `^21.0.0`. Projects on another version no longer get peer warnings, or errors with `strict-peer-dependencies`.
- Updated dependencies [[`a71b758`](https://github.com/famiglio/spellbook/commit/a71b75894a15abb6b7ba8a7ecd70f8cadd8d3ce0), [`28da378`](https://github.com/famiglio/spellbook/commit/28da378f51a2449a7edf7d90de45a8aa2a034d58), [`f1878df`](https://github.com/famiglio/spellbook/commit/f1878df930f1074e59149afb94381722f8edf243), [`40830d2`](https://github.com/famiglio/spellbook/commit/40830d273360ed2ee3f8fdc2fa37b2a8815ed576), [`838f175`](https://github.com/famiglio/spellbook/commit/838f1756f146a02bc05b5e1242b1104c70451611), [`4cb5875`](https://github.com/famiglio/spellbook/commit/4cb587515b276014a810b040b16dcc915ef9bcc9)]:
  - @famiglio/shared-spells@6.0.0

## 5.2.0

### Minor Changes

- [#64](https://github.com/famiglio/spellbook/pull/64) [`68909f4`](https://github.com/famiglio/spellbook/commit/68909f4e482a1a233b07e7e0fe4e8da93e3e85d1) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Raise the commit message header length limit from 72 to 100 characters across Commitlint (`header-max-length: 100`), czg (`maxHeaderLength: 99`, leaving 1 character for `!`), and VS Code (`git.inputValidationSubjectLength: 100`).

### Patch Changes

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

### Patch Changes

- Updated dependencies [[`ca7c022`](https://github.com/famiglio/spellbook/commit/ca7c0220c13f16647637ac0cc17b91dc032aaf9f)]:
  - @famiglio/shared-spells@5.0.0

## 4.0.0

### Patch Changes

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
