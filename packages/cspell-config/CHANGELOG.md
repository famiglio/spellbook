# @famiglio/cspell-config

## 5.2.0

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

### Major Changes

- [#8](https://github.com/famiglio/spellbook/pull/8) [`ca7c022`](https://github.com/famiglio/spellbook/commit/ca7c0220c13f16647637ac0cc17b91dc032aaf9f) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Remove the `dictionaries` export. Use `DICTIONARIES` instead, which holds the same list.
  
  `DICTIONARIES`, `LANGUAGE_DICTIONARIES` and `words` are now `readonly string[]`. Copy them before you change them, for example `[...words, 'kubectl']`.
  
  Add the `configs` object, which maps each configuration name, such as `recommended-it` or `polyglot`, to its configuration, and the `@famiglio/cspell-config/data` and `@famiglio/cspell-config/utils` entry points. The accepted words now spell `chakra` correctly, and no longer include `insection`.

### Patch Changes

- Updated dependencies [[`ca7c022`](https://github.com/famiglio/spellbook/commit/ca7c0220c13f16647637ac0cc17b91dc032aaf9f)]:
  - @famiglio/shared-spells@5.0.0

## 4.0.0

### Minor Changes

- [#7](https://github.com/famiglio/spellbook/pull/7) [`74b2656`](https://github.com/famiglio/spellbook/commit/74b26560300720cb5df44963d9139b1a79ad45f0) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Accept the words that the famiglio starters bring: `amannn`, `drpx`, `jscoverage`, `pkgs`, `rhysd` and `wscript`. Projects can remove them from their own words file.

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
