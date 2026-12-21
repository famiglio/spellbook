---
'@famiglio/eslint-plugin': minor
---

Export `createIgnores({ cwd })` from `@famiglio/eslint-plugin/configs/ignores`, to read `.gitignore` from a given folder. The `ignores` configuration reads it from the folder where ESLint starts, so running ESLint from a subfolder, or from an editor, skipped the root `.gitignore`. Add `createIgnores({ cwd: import.meta.dirname })` to your configuration to always read the one next to it. The existing configurations do not change.
