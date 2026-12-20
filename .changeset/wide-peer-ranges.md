---
'@famiglio/commitlint-config': patch
'@famiglio/cspell-config': patch
'@famiglio/cz-config': patch
'@famiglio/eslint-plugin': patch
'@famiglio/prettier-config': patch
---

Accept every version of a peer that the packages support, instead of the version that the repository tests with. For example, `@famiglio/prettier-config` asked for exactly `prettier` 3.10.3, and now accepts `^3.6.0`. The others accept any minor of their major: `eslint` 10, `cspell` 10, `czg` 1 and `@commitlint/cli` 21. Projects on another version no longer get peer warnings, or errors with `strict-peer-dependencies`.
