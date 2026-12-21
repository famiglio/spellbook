---
'@famiglio/eslint-plugin': patch
---

Stop reporting valid shell scripts as errors. In a project without a Prettier plugin for shell scripts, `prettier/prettier` read `.sh` and `.bash` files as JavaScript and failed with `Parsing error: Missing semicolon`. The rule is now off for these files, and `@eslint/shell` still lints them. If you use `@famiglio/prettier-config`, check the format of your scripts with `prettier --check`, because ESLint no longer does.
