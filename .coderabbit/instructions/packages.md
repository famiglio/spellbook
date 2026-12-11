---
id: packages
name: Package Reviews
paths:
  - 'packages/**'
exclude:
  - 'packages/**/dist/**'
  - 'packages/**/coverage/**'
  - 'packages/**/*.tsbuildinfo'
---

Packages in `packages/` are published to npm and used by downstream projects. Review them carefully.

## Rules

- **Exports must match `package.json`**: Every `exports` entry must have a corresponding file in `files`.
- **No private deps in exports**: Do not export types or values that depend on `devDependencies` or `peerDependencies` not declared in `peerDependencies`.
- **Version bumps**: A changeset is required for any change to a package's public API, behavior, or CLI. Internal refactors and test changes do not need a changeset.
- **Test coverage**: New features must include tests. Run `pnpm test` in the package directory.
- **Build output**: `dist/` is committed for some packages. Do not edit `dist/` directly; run `pnpm build`.

## Scope Labels

When a PR touches a package, add the corresponding label:

- `@famiglio/commitlint-config`
- `@famiglio/cspell-config`
- `@famiglio/cz-config`
- `@famiglio/editorconfig`
- `@famiglio/eslint-plugin`
- `@famiglio/git-config`
- `@famiglio/ide-config`
- `@famiglio/prettier-config`
- `@famiglio/shared-spells`
- `@famiglio/typescript-config`
- `@famiglio/vscode-config`
