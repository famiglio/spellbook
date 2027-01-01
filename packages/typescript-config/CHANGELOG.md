# @famiglio/typescript-config

## 8.0.0

No changes in this release.

## 7.0.0

### Minor Changes

- [#134](https://github.com/famiglio/spellbook/pull/134) [`f6bbed1`](https://github.com/famiglio/spellbook/commit/f6bbed130c5defa4ed527fb6314ed74eb0185767) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Publish the config file of each tool, such as `eslint.config.mjs` or `tsconfig.json`, in the `assets/` folder of its package. The companion skill now copies the file from `node_modules`, so a project always gets the one of the version that it installs.

- [#127](https://github.com/famiglio/spellbook/pull/127) [`329f989`](https://github.com/famiglio/spellbook/commit/329f9897ea7a50480dbecd4fd4d48e9098d90f84) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Each package now publishes its companion agent skill in `skills/`. Run `npx skills sync -y` in a project to link the skill of the version that it installs. `npx skills add famiglio/spellbook` still works, and `npx skills update` moves an installed skill to its new path by itself.

## 6.0.0

### Major Changes

- [#89](https://github.com/famiglio/spellbook/pull/89) [`838f175`](https://github.com/famiglio/spellbook/commit/838f1756f146a02bc05b5e1242b1104c70451611) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Require Node.js 26 or later. Every package now declares `engines.node: ">=26"`, so the package manager warns on an older Node.js at install time, instead of the configurations failing later when a tool loads them. Upgrade Node.js to 26 before you update.

### Patch Changes

- [#87](https://github.com/famiglio/spellbook/pull/87) [`56d78cd`](https://github.com/famiglio/spellbook/commit/56d78cd55482f61f34a4d59fabbc84b222123d9f) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Declare the real minimum TypeScript version: 5.8. Every preset extends `base.json`, which turns on `erasableSyntaxOnly`, an option of TypeScript 5.8, so on 5.5 to 5.7 `tsc` stopped with an unknown compiler option, while the README said 5.5. `typescript` is now an optional peer (`>=5.8.0`), so the package manager warns about an older version, and a project on `@typescript/native` alone gets no warning.

## 5.2.0

No changes in this release.

## 5.1.1

No changes in this release.

## 5.1.0

No changes in this release.

## 5.0.0

No changes in this release.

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
