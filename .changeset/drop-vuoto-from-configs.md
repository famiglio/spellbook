---
'@famiglio/eslint-plugin': major
---

Remove the `vuoto` plugin and its rules from every shared config. The configs no longer report invisible or irregular Unicode whitespace.

If your ESLint config sets a `vuoto/*` rule, remove that rule, or install `@famiglio/eslint-plugin-vuoto` and add its config yourself. Otherwise ESLint stops with `Could not find plugin "vuoto"`.
