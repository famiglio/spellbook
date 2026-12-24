# spellbook Agent Skills

[Agent skills](https://agentskills.io) that teach coding agents, such as Claude Code, Codex, Cursor and GitHub Copilot, how to set up and use the spellbook packages.

## Skills

| Skill                            | Package                       | Use it to                                                                       |
| -------------------------------- | ----------------------------- | ------------------------------------------------------------------------------- |
| `spellbook-configure-eslint`     | `@famiglio/eslint-plugin`     | Choose and extend the ESLint flat configurations, and follow their rules.       |
| `spellbook-configure-prettier`   | `@famiglio/prettier-config`   | Configure Prettier, its framework plugins and `.prettierignore`.                |
| `spellbook-configure-cspell`     | `@famiglio/cspell-config`     | Configure CSpell, add project words and fix spelling problems.                  |
| `spellbook-configure-commitlint` | `@famiglio/commitlint-config` | Check Conventional Commits with workspace scopes, and write messages that pass. |
| `spellbook-configure-czg`        | `@famiglio/cz-config`         | Set up and customize the czg commit prompt.                                     |
| `spellbook-configure-editor`     | `@famiglio/ide-config`        | Add and update `.editorconfig` and the `.vscode/` settings and recommendations. |
| `spellbook-configure-git`        | `@famiglio/git-config`        | Add and update the Git configuration, aliases, attributes and ignore patterns.  |
| `spellbook-configure-typescript` | `@famiglio/typescript-config` | Choose a `tsconfig` preset, and write code that its strict options accept.      |
| `spellbook-reuse-shared-spells`  | `@famiglio/shared-spells`     | Use the shared ignores, import groups, commit types and workspace discovery.    |

Each skill follows the [Agent Skills specification](https://agentskills.io/specification), and lives in the package that it configures, which publishes it:

```text
packages/prettier-config/
└── skills/
    └── spellbook-configure-prettier/
        └── SKILL.md      # the steps and rules, loaded when the skill is used
```

## Install

Install them in a project with the [`skills`](https://github.com/vercel-labs/skills) CLI.

If the project has the packages, link the skill of each installed package, in its version. Run it again after an update of the packages, or add it to the `prepare` script:

```sh
npx skills sync -y
```

Or add them from GitHub, in their latest version:

```sh
# Every skill
npx skills add famiglio/spellbook

# One skill
npx skills add famiglio/spellbook --skill spellbook-configure-eslint

# For some agents only
npx skills add famiglio/spellbook -a claude-code -a codex
```

The CLI writes the skills to `.agents/skills/`, which Codex, Cursor and most other agents read, and links them into `.claude/skills/` for Claude Code. Add `-g` to install them for your user instead of the project.

To install them by hand, copy the folders in `packages/*/skills/` into the `.agents/skills/` folder of your project (or `.claude/skills/` for Claude Code).

## Usage

Agents load a skill when the request matches its description. You can also name it:

- _"Set up Prettier in this project with `spellbook-configure-prettier`."_
- _"Use the Next.js ESLint configuration with `spellbook-configure-eslint`."_
- _"Add these words to the CSpell configuration with `spellbook-configure-cspell`."_
- _"Check the commit messages with Commitlint using `spellbook-configure-commitlint`."_
- _"Set up shared Git configuration with `spellbook-configure-git`."_
- _"Add the editor files to this project with `spellbook-configure-editor`."_
