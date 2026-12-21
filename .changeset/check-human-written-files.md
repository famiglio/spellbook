---
'@famiglio/shared-spells': major
'@famiglio/eslint-plugin': major
'@famiglio/cspell-config': major
'@famiglio/prettier-config': major
---

Check the files that people write. The shared ignores now have only files that tools generate or download, so ESLint, CSpell and Prettier also check:

- the instructions and settings of AI agents, such as `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `.github/instructions/`, `.claude/`, `.cursor/` and `.agents/`. Installed skills (`.agents/skills/`) and plugins are still ignored;
- changesets, but not the `README.md` and `config.json` of `.changeset/`;
- `.vscode/`, `.devcontainer/`, `.docker/`, `.editorconfig`, `.babelrc` and the Prettier configuration files;
- `.d.ts` files outside the build outputs, except `next-env.d.ts` and `worker-configuration.d.ts`;
- `.cargo/config.toml`, `go.work`, and Handlebars and Mustache templates.

`@famiglio/eslint-plugin` reads Dev Container files as JSON with comments. `@famiglio/prettier-config/prettierignore` no longer exports `prettierExceptions`, because no pattern needs an exception: copy `.prettierignore` again.

The tools can report new problems in these files. To skip one again, add it to the ignores of your project.
