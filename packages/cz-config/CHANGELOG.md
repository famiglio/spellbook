# @famiglio/cz-config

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

### Major Changes

- [#8](https://github.com/famiglio/spellbook/pull/8) [`ca7c022`](https://github.com/famiglio/spellbook/commit/ca7c0220c13f16647637ac0cc17b91dc032aaf9f) Thanks [@dcdavidev](https://github.com/dcdavidev)! - The prompt now accepts only the scopes that Commitlint accepts: `allowCustomScopes` is `false`. Set it back to `true` in your `cz.config.mjs` if you need a custom scope, and allow it in Commitlint too.
  
  Breaking changes are now marked with `!` before the colon (`markBreakingChangeMode: true`). The header holds at most 71 characters, so it stays within the 72 that Commitlint allows after the `!` is added. The subject can no longer be empty.
  
  The issue prefixes are now `Closes`, `Fixes` and `Refs`, which GitHub recognizes, instead of `closed`. The package root also exports `prompt` and `THEME_COLOR_CODE`.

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
