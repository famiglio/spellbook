# @famiglio/eslint-plugin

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
