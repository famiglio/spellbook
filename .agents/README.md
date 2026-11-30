# spellbook Agent Skills

[Agent skills](https://agentskills.io) that teach coding agents, such as Claude Code, Codex, Cursor and GitHub Copilot, how to set up and use the spellbook packages.

## Skills

| Skill                           | Package                         | Use it to                                                                                               |
| ------------------------------- | ------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `spellbook-setup`               | `@famiglio/sbx`                 | Set up the whole suite with `sbx init`: ESLint, Prettier, CSpell, Commitlint, czg, Lefthook.            |
| `spellbook-eslint-plugin`       | `@famiglio/eslint-plugin`       | Choose and extend the ESLint flat configurations, and follow their rules.                               |
| `spellbook-prettier-config`     | `@famiglio/prettier-config`     | Configure Prettier and its plugins, including the pnpm `publicHoistPattern`.                            |
| `spellbook-cspell-config`       | `@famiglio/cspell-config`       | Configure CSpell, add project words and fix spelling problems.                                          |
| `spellbook-commitlint-config`   | `@famiglio/commitlint-config`   | Check Conventional Commits with workspace scopes, and write messages that pass.                         |
| `spellbook-cz-config`           | `@famiglio/cz-config`           | Set up and customize the czg commit prompt.                                                             |
| `spellbook-editorconfig`        | `@famiglio/editorconfig`        | Add and update the `.editorconfig` file.                                                                |
| `spellbook-typescript-config`   | `@famiglio/typescript-config`   | Choose a `tsconfig` preset, and write code that its strict options accept.                              |
| `spellbook-vscode-config`       | `@famiglio/vscode-config`       | Add and update the `.vscode/` settings and extension recommendations.                                   |
| `spellbook-shared-spells`       | `@famiglio/shared-spells`       | Use the shared ignores, import groups, commit types and workspace discovery.                            |
| `spellbook-vuoto`               | `@famiglio/vuoto`               | Find and fix invisible Unicode whitespace in any file with the `vuoto` CLI or API, in CI and Git hooks. |
| `spellbook-drpx`                | `@famiglio/drpx`                | Release and publish packages with the `drpx` CLI: version bumps, changelogs, npm and JSR.               |
| `spellbook-eslint-plugin-vuoto` | `@famiglio/eslint-plugin-vuoto` | Report and fix invisible Unicode whitespace in JavaScript and TypeScript with ESLint.                   |

Each skill is a `SKILL.md` file in [`skills/`](./skills).

## Install

Install them in a project with the [`skills`](https://github.com/vercel-labs/skills) CLI:

```sh
# Every skill
npx skills add famiglio/spellbook

# One skill
npx skills add famiglio/spellbook --skill spellbook-setup

# For some agents only
npx skills add famiglio/spellbook -a claude-code -a codex
```

The CLI writes the skills to `.agents/skills/`, which Codex, Cursor and most other agents read, and links them into `.claude/skills/` for Claude Code. Add `-g` to install them for your user instead of the project.

To install them by hand, copy the folders of [`skills/`](./skills) into the `.agents/skills/` folder of your project (or `.claude/skills/` for Claude Code).

## Usage

Agents load a skill when the request matches its description. You can also name it:

- _"Set up linting, formatting and Git hooks in this project with `spellbook-setup`."_
- _"Use the Next.js ESLint configuration with `spellbook-eslint-plugin`."_
- _"Add these words to the CSpell configuration with `spellbook-cspell-config`."_
- _"Write a commit message for my staged changes with `spellbook-commitlint-config`."_
- _"Find and remove zero-width spaces in this repository with `spellbook-vuoto`."_
