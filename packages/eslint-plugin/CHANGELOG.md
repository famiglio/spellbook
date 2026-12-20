# @famiglio/eslint-plugin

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
