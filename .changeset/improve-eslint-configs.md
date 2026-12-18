---
'@famiglio/eslint-plugin': minor
---

Improve the ESLint flat configurations, fix `package.json` dependency linting, and expose all standalone configs:

- Fix `eslint-plugin-node-dependencies` so it runs on `**/package.json` alongside `@eslint/json`, exposed as the new `package-json` configuration.
- Add `ignores` (automatically loading `.gitignore` from `process.cwd()` when present plus the shared ignore list), `prettier`, and `javascript` configurations to `plugin.configs` and `package.json` exports.
- Expose all individual configuration subpaths (`@famiglio/eslint-plugin/configs/<name>`).
- Deduplicate global ignores and Prettier inside `recommended` and `nextjs`, compose `nextjs` from the shared base rules, remove stale rule overrides, and add `famiglio/*` names to every flat config block.
