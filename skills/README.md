# spellbook Agent Skills

[Agent skills](https://agentskills.io) that teach coding agents, such as Claude Code, Codex, Cursor and GitHub Copilot, how to set up and use the spellbook packages.

## Skills

| Skill                         | Package                       | Use it to                                                                       |
| ----------------------------- | ----------------------------- | ------------------------------------------------------------------------------- |
| `spellbook-eslint-plugin`     | `@famiglio/eslint-plugin`     | Choose and extend the ESLint flat configurations, and follow their rules.       |
| `spellbook-prettier-config`   | `@famiglio/prettier-config`   | Configure Prettier and its plugins, including the pnpm `publicHoistPattern`.    |
| `spellbook-cspell-config`     | `@famiglio/cspell-config`     | Configure CSpell, add project words and fix spelling problems.                  |
| `spellbook-commitlint-config` | `@famiglio/commitlint-config` | Check Conventional Commits with workspace scopes, and write messages that pass. |
| `spellbook-cz-config`         | `@famiglio/cz-config`         | Set up and customize the czg commit prompt.                                     |
| `spellbook-editorconfig`      | `@famiglio/editorconfig`      | Add and update the `.editorconfig` file.                                        |
| `spellbook-ide-config`        | `@famiglio/ide-config`        | Add and update `.editorconfig` and the `.vscode/` settings and recommendations. |
| `spellbook-git-config`        | `@famiglio/git-config`        | Add and update the Git configuration, aliases, attributes and ignore patterns.  |
| `spellbook-typescript-config` | `@famiglio/typescript-config` | Choose a `tsconfig` preset, and write code that its strict options accept.      |
| `spellbook-vscode-config`     | `@famiglio/vscode-config`     | Add and update the `.vscode/` settings and extension recommendations.           |
| `spellbook-shared-spells`     | `@famiglio/shared-spells`     | Use the shared ignores, import groups, commit types and workspace discovery.    |

Each skill follows the [Agent Skills specification](https://agentskills.io/specification) and has its own folder:

```text
spellbook-prettier-config/
├── SKILL.md      # the steps and the rules, loaded when the skill is used
├── references/   # details, loaded only when a step needs them
├── assets/       # files to copy into the project, such as config templates
└── scripts/      # scripts to run, such as a merge of an existing file
```

`references/`, `assets/` and `scripts/` are optional: a skill has the ones it needs.

## Install

Install them in a project with the [`skills`](https://github.com/vercel-labs/skills) CLI:

```sh
# Every skill
npx skills add famiglio/spellbook

# One skill
npx skills add famiglio/spellbook --skill spellbook-eslint-plugin

# For some agents only
npx skills add famiglio/spellbook -a claude-code -a codex
```

The CLI writes the skills to `.agents/skills/`, which Codex, Cursor and most other agents read, and links them into `.claude/skills/` for Claude Code. Add `-g` to install them for your user instead of the project.

To install them by hand, copy the skill folders of this directory into the `.agents/skills/` folder of your project (or `.claude/skills/` for Claude Code).

## Usage

Agents load a skill when the request matches its description. You can also name it:

- _"Set up Prettier in this project with `spellbook-prettier-config`."_
- _"Use the Next.js ESLint configuration with `spellbook-eslint-plugin`."_
- _"Add these words to the CSpell configuration with `spellbook-cspell-config`."_
- _"Write a commit message for my staged changes with `spellbook-commitlint-config`."_
- _"Set up shared Git configuration with `spellbook-git-config`."_
- _"Add the editor files to this project with `spellbook-ide-config`."_
