---
'@famiglio/shared-spells': minor
'@famiglio/commitlint-config': minor
'@famiglio/cz-config': minor
---

Accept any commit scope when no workspace package is found, and allow extra scopes.

- `@famiglio/commitlint-config` turns `scope-enum` off when it finds no workspace package, as in a single-package repository or when the package manager cannot run. Before, only `release` was allowed there, so `fix(api): …` was rejected without saying why. `@famiglio/cz-config` then lets you type any scope.
- Both packages export `createConfig({ scopes, cwd })`, which adds scopes such as `docs` or `deps` to the workspace package names: `export default createConfig({ scopes: ['docs'] });`. The default exports stay the same.
- `@famiglio/shared-spells/workspace-scopes` exports `hasWorkspaceScopes` and `createWorkspaceScopes({ cwd, extraScopes })`.
