---
'@famiglio/commitlint-config': patch
'@famiglio/cspell-config': patch
'@famiglio/cz-config': patch
'@famiglio/eslint-plugin': patch
'@famiglio/prettier-config': patch
---

Accept every version of a peer that the packages support, instead of the version that the repository tests with. For example, `@famiglio/prettier-config` asked for exactly `prettier` 3.10.3, and now accepts `^3.7.0`. The others accept `eslint` `^10.4.0`, `cspell` `^10.0.0`, `czg` `^1.3.9` and `@commitlint/cli` `^21.0.0`. Projects on another version no longer get peer warnings, or errors with `strict-peer-dependencies`.
