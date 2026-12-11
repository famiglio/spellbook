---
'@famiglio/eslint-plugin': minor
'@famiglio/prettier-config': minor
---

JSONC files, `tsconfig*.json` files and the JSON files in `.vscode/` now get trailing commas: Prettier formats them with the `jsonc` parser and `trailingComma: 'all'`, and the ESLint JSON configuration accepts trailing commas. Run `pnpm lint+fmt:fix` once after the update to add them.

`@famiglio/eslint-plugin` now exports `configs` and the `ESLintConfig` type from its root. `@famiglio/prettier-config` exports `overrides` and `plugins` from its root, and no longer ignores `AGENTS.md` and `CLAUDE.md`, so Prettier formats them.
