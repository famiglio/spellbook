---
'@famiglio/eslint-plugin': patch
'@famiglio/shared-spells': patch
---

Sort imports into the right groups. A name in an import group now matches only that package and its subpaths: `fs` matches `fs` and `fs/promises`, but no longer `fs-extra`, and `react` no longer matches `react-hook-form`. Type imports stay in the group of their package. Names that end with `-`, `/` or `:`, such as `expo-`, `@/` or `node:`, still match every import that starts with them.

The `backendMiddlewares` group of `@famiglio/shared-spells` now has `pino` too, next to `pino-`.

Packages that only started with a listed name, such as `fs-extra`, `netlify` or `react-hook-form`, move to the third-party group. Run `eslint --fix` once to sort the imports again.
