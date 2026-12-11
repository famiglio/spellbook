---
'@famiglio/cz-config': major
---

The prompt now accepts only the scopes that Commitlint accepts: `allowCustomScopes` is `false`. Set it back to `true` in your `cz.config.mjs` if you need a custom scope, and allow it in Commitlint too.

Breaking changes are now marked with `!` before the colon (`markBreakingChangeMode: true`). The header holds at most 71 characters, so it stays within the 72 that Commitlint allows after the `!` is added. The subject can no longer be empty.

The issue prefixes are now `Closes`, `Fixes` and `Refs`, which GitHub recognizes, instead of `closed`. The package root also exports `prompt` and `THEME_COLOR_CODE`.
