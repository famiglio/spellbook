# @famiglio/eslint-plugin

## 8.0.0

### Patch Changes

- Updated dependencies []:
  - @famiglio/shared-spells@8.0.0

## 7.0.0

### Minor Changes

- [#134](https://github.com/famiglio/spellbook/pull/134) [`f6bbed1`](https://github.com/famiglio/spellbook/commit/f6bbed130c5defa4ed527fb6314ed74eb0185767) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Publish the config file of each tool, such as `eslint.config.mjs` or `tsconfig.json`, in the `assets/` folder of its package. The companion skill now copies the file from `node_modules`, so a project always gets the one of the version that it installs.

- [#127](https://github.com/famiglio/spellbook/pull/127) [`329f989`](https://github.com/famiglio/spellbook/commit/329f9897ea7a50480dbecd4fd4d48e9098d90f84) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Each package now publishes its companion agent skill in `skills/`. Run `npx skills sync -y` in a project to link the skill of the version that it installs. `npx skills add famiglio/spellbook` still works, and `npx skills update` moves an installed skill to its new path by itself.

### Patch Changes

- [#133](https://github.com/famiglio/spellbook/pull/133) [`3395a52`](https://github.com/famiglio/spellbook/commit/3395a52de2adf070c12f83502c681888eddfc09a) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Turn off `unicorn/single-line-block-comment-style`, which eslint-plugin-unicorn 81 adds to its recommended rules. `eslint --fix` no longer rewrites a one-line JSDoc comment, such as `/** The answer. */`, as a block without the `*` prefix.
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

- [#89](https://github.com/famiglio/spellbook/pull/89) [`838f175`](https://github.com/famiglio/spellbook/commit/838f1756f146a02bc05b5e1242b1104c70451611) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Require Node.js 26 or later. Every package now declares `engines.node: ">=26"`, so the package manager warns on an older Node.js at install time, instead of the configurations failing later when a tool loads them. Upgrade Node.js to 26 before you update.

### Patch Changes

- [#83](https://github.com/famiglio/spellbook/pull/83) [`a71b758`](https://github.com/famiglio/spellbook/commit/a71b75894a15abb6b7ba8a7ecd70f8cadd8d3ce0) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Sort imports into the right groups. A name in an import group now matches only that package and its subpaths: `fs` matches `fs` and `fs/promises`, but no longer `fs-extra`, and `react` no longer matches `react-hook-form`. Type imports stay in the group of their package. Names that end with `-`, `/` or `:`, such as `expo-`, `@/` or `node:`, still match every import that starts with them.
  
  The `backendMiddlewares` group of `@famiglio/shared-spells` now has `pino` too, next to `pino-`.
  
  Packages that only started with a listed name, such as `fs-extra`, `netlify` or `react-hook-form`, move to the third-party group. Run `eslint --fix` once to sort the imports again.

- [#86](https://github.com/famiglio/spellbook/pull/86) [`3f0a2af`](https://github.com/famiglio/spellbook/commit/3f0a2af2d4027ca77772302d80cb95bb5a7a323c) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Declare `prettier` (3.7 or later) as a peer dependency. Every configuration runs Prettier through `eslint-plugin-prettier`, which needs it, but the plugin did not say so, and the install command in the README left it out. A project that followed the README failed when ESLint loaded the `prettier/prettier` rule. Install it with `pnpm add -D prettier`.

- [#94](https://github.com/famiglio/spellbook/pull/94) [`66738a0`](https://github.com/famiglio/spellbook/commit/66738a02f909f94e4d7d26e495bdcae9cde4687a) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Stop reporting valid shell scripts as errors. In a project without a Prettier plugin for shell scripts, `prettier/prettier` read `.sh` and `.bash` files as JavaScript and failed with `Parsing error: Missing semicolon`. The rule is now off for these files, and `@eslint/shell` still lints them. If you use `@famiglio/prettier-config`, check the format of your scripts with `prettier --check`, because ESLint no longer does.

- [#85](https://github.com/famiglio/spellbook/pull/85) [`4fb4700`](https://github.com/famiglio/spellbook/commit/4fb47005ebddf69f2b5b1e57fc68a486961a5fef) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Accept every version of a peer that the packages support, instead of the version that the repository tests with. For example, `@famiglio/prettier-config` asked for exactly `prettier` 3.10.3, and now accepts `^3.7.0`. The others accept `eslint` `^10.4.0`, `cspell` `^10.0.0`, `czg` `^1.3.9` and `@commitlint/cli` `^21.0.0`. Projects on another version no longer get peer warnings, or errors with `strict-peer-dependencies`.
- Updated dependencies [[`a71b758`](https://github.com/famiglio/spellbook/commit/a71b75894a15abb6b7ba8a7ecd70f8cadd8d3ce0), [`28da378`](https://github.com/famiglio/spellbook/commit/28da378f51a2449a7edf7d90de45a8aa2a034d58), [`f1878df`](https://github.com/famiglio/spellbook/commit/f1878df930f1074e59149afb94381722f8edf243), [`40830d2`](https://github.com/famiglio/spellbook/commit/40830d273360ed2ee3f8fdc2fa37b2a8815ed576), [`838f175`](https://github.com/famiglio/spellbook/commit/838f1756f146a02bc05b5e1242b1104c70451611), [`4cb5875`](https://github.com/famiglio/spellbook/commit/4cb587515b276014a810b040b16dcc915ef9bcc9)]:
  - @famiglio/shared-spells@6.0.0

## 5.2.0

### Minor Changes

- [#63](https://github.com/famiglio/spellbook/pull/63) [`951ae20`](https://github.com/famiglio/spellbook/commit/951ae206c2e25e2da0ebfdccfd69606b7954b9a0) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Improve the ESLint flat configurations, fix `package.json` dependency linting, and expose all standalone configs:
  
  - Fix `eslint-plugin-node-dependencies` so it runs on `**/package.json` alongside `@eslint/json`, exposed as the new `package-json` configuration.
  - Add `ignores` (automatically loading `.gitignore` from `process.cwd()` when present plus the shared ignore list), `prettier`, and `javascript` configurations to `plugin.configs` and `package.json` exports.
  - Expose all individual configuration subpaths (`@famiglio/eslint-plugin/configs/<name>`).
  - Deduplicate global ignores and Prettier inside `recommended` and `nextjs`, compose `nextjs` from the shared base rules, remove stale rule overrides, and add `famiglio/*` names to every flat config block.

- [#58](https://github.com/famiglio/spellbook/pull/58) [`1765549`](https://github.com/famiglio/spellbook/commit/1765549910f54938630a6d0e0b1a0af4d5418003) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Upgrade `eslint-plugin-unicorn` from `^80.0.0` to `^81.0.2`, enabling its new recommended rules (`no-two-element-array-literal-loop`, `no-caught-error-message-rewrite`, `prefer-map-get`, `prefer-named-character-references`, `prefer-string-coercion`, `no-adjacent-block-comments`, and `no-magic-escape-sequences`). The v81 breaking change in `unicorn/no-null` does not affect consumers because `unicorn/no-null` is already disabled.

### Patch Changes

- [#61](https://github.com/famiglio/spellbook/pull/61) [`ac3bc87`](https://github.com/famiglio/spellbook/commit/ac3bc877dcfae16745cb8363ff4c775293443241) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Update `@next/eslint-plugin-next` to `^16.5.3` and `eslint-plugin-jsdoc` to `^65.8.6`.

- [#57](https://github.com/famiglio/spellbook/pull/57) [`52619a5`](https://github.com/famiglio/spellbook/commit/52619a532fcd6de0cf9f3fe3f96555e55d8803e0) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Update `@eslint/shell` to `^0.2.0` and remove the `ESLint.Plugin` type cast workaround in `shell-bash` config.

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

- [#10](https://github.com/famiglio/spellbook/pull/10) [`d4d5507`](https://github.com/famiglio/spellbook/commit/d4d550771c9a0b92ee25b4ea45e6f4eb925730fb) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Require `typescript-eslint` 8.75.0, `eslint-config-prettier` 10.2.0, `@next/eslint-plugin-next` 16.5.1 and `eslint-plugin-jsdoc` 65.7.5 or later.
- Updated dependencies [[`ca7c022`](https://github.com/famiglio/spellbook/commit/ca7c0220c13f16647637ac0cc17b91dc032aaf9f)]:
  - @famiglio/shared-spells@5.0.0

## 4.0.0

### Major Changes

- [#6](https://github.com/famiglio/spellbook/pull/6) [`d1d5bd9`](https://github.com/famiglio/spellbook/commit/d1d5bd9f211e240b85a231ea6fd04e071c540079) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Require a file overview in every JavaScript and TypeScript module. The `jsdoc/require-file-overview` rule reports a module that does not start with one JSDoc block with an `@file` tag.
  
  To upgrade, add a header at the top of each module:
  
  ```js
  /**
   * @file What this module does.
   */
  ```
  
  The Markdown configuration also accepts GitHub alerts, such as `> [!WARNING]`, instead of reporting them as missing label references.

### Patch Changes

- [#6](https://github.com/famiglio/spellbook/pull/6) [`d1d5bd9`](https://github.com/famiglio/spellbook/commit/d1d5bd9f211e240b85a231ea6fd04e071c540079) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Update the dependencies:
  
  - `@famiglio/prettier-config` now needs Prettier 3.10.2 as its peer dependency.
  - `@famiglio/cspell-config` now needs CSpell 10.7.0 or later as its peer dependency.
  - `@famiglio/eslint-plugin` uses `eslint-plugin-jsdoc` 65.7.3, `@next/eslint-plugin-next` 16.5.0, `@eslint-react/eslint-plugin` 5.30.8, `@eslint/json` 2.1.2 and `globals` 17.15.0.
- Updated dependencies []:
  - @famiglio/shared-spells@4.0.0

## 3.0.0

### Major Changes

- [#2](https://github.com/famiglio/spellbook/pull/2) [`24a88b6`](https://github.com/famiglio/spellbook/commit/24a88b618070cf8e8b895e2c51ab4d2bc0c703dc) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Remove the `vuoto` plugin and its rules from every shared config. The configs no longer report invisible or irregular Unicode whitespace.
  
  If your ESLint config sets a `vuoto/*` rule, remove that rule, or install `@famiglio/eslint-plugin-vuoto` and add its config yourself. Otherwise ESLint stops with `Could not find plugin "vuoto"`.

### Patch Changes

- [#2](https://github.com/famiglio/spellbook/pull/2) [`b62dd69`](https://github.com/famiglio/spellbook/commit/b62dd69a27f4684654c2e42cdda23ac306ef45ea) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Parse YAML front matter in Markdown files, so its lists are no longer reported as missing label references.
- Updated dependencies []:
  - @famiglio/shared-spells@3.0.0

## 2.0.0

### Major Changes

- chore(release): automated major release bump

### Patch Changes

- Updated dependencies []:
  - @famiglio/shared-spells@2.0.0
  - @famiglio/eslint-plugin-vuoto@2.0.0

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
