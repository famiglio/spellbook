# Famiglio Spellbook

![famiglio/spellbook: a glowing open spellbook with curly braces and stars, next to the name spellbook and the words "Shared configs, plugins, and utilities for Famiglio projects."](assets/banner.png)

> Shared developer configurations, plugins, and utilities for Famiglio projects.

## Contents

- [What spellbook is](#what-spellbook-is)
- [Packages](#packages)
- [Agent skills](#agent-skills)
- [Work on spellbook](#work-on-spellbook)
- [License](#license)

## What spellbook is

Spellbook is a pnpm and Turborepo monorepo of opinionated `@famiglio/*` packages for linting, formatting, spell checking, TypeScript presets, Git, editors, and Conventional Commits. It pairs with [Famiglio Rede](https://github.com/famiglio/rede): rede holds the standards and workflow skills, and spellbook holds the shareable tooling packages that projects install.

## Packages

| Package                                                       | Description                                                                               |
| ------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| [`@famiglio/eslint-plugin`](./packages/eslint-plugin)         | ESLint flat configs for JavaScript, TypeScript, JSON, Markdown, CSS, shell, and Next.js.  |
| [`@famiglio/prettier-config`](./packages/prettier-config)     | Prettier rules and plugins, with configs for Astro, Svelte, Tailwind CSS, SQL, and nginx. |
| [`@famiglio/typescript-config`](./packages/typescript-config) | `tsconfig` presets for building, type checking, and testing Node.js, React, and web apps. |
| [`@famiglio/cspell-config`](./packages/cspell-config)         | CSpell configuration for code and docs in five languages.                                 |
| [`@famiglio/commitlint-config`](./packages/commitlint-config) | Commitlint rules for Conventional Commits with workspace package scopes.                  |
| [`@famiglio/cz-config`](./packages/cz-config)                 | `czg` prompt for writing Conventional Commits with workspace package scopes.              |
| [`@famiglio/ide-config`](./packages/ide-config)               | EditorConfig file, VS Code settings, and extension recommendations in one package.        |
| [`@famiglio/git-config`](./packages/git-config)               | Shared Git configuration, aliases, `.gitattributes`, and `.gitignore` templates.          |
| [`@famiglio/shared-spells`](./packages/shared-spells)         | Shared ignore patterns, import groups, commit types, and workspace scope discovery.       |

Each package `README.md` explains how to install and use it.

## Agent skills

Coding agents can learn to set up and use these packages with the [spellbook agent skills](./docs/skills.md). Each package publishes its own skill, so a project gets the skill of the version that it installs:

```sh
npx skills sync -y
```

Or add them all from GitHub:

```sh
npx skills add famiglio/spellbook
```

## Work on spellbook

You need [Git](https://git-scm.com/downloads), [pnpm](https://pnpm.io/installation) (the version in the `packageManager` field of [`package.json`](./package.json)), and Node.js in the version that [`.nvmrc`](./.nvmrc) names.

1. Get the code, install dependencies and Git hooks, and build the workspace packages:

   ```sh
   git clone https://github.com/famiglio/spellbook.git
   cd spellbook
   pnpm install
   pnpm build
   ```

   Spellbook lints, formats, and spell-checks itself using its own workspace packages from `dist/`, so build once before running the checks.

2. Check that everything works:

   ```sh
   pnpm lint+fmt:check
   pnpm lint:spelling
   pnpm lint:types
   pnpm test
   ```

Then read:

- [Architecture](ARCHITECTURE.md), to see how the packages, skills, scripts, and CI checks fit together.
- [Contributing](CONTRIBUTING.md), to set up each step in detail, see all scripts and Git hooks, or send a change.
- [Code of Conduct](CODE_OF_CONDUCT.md), for community expectations.
- [Security](SECURITY.md), to report a vulnerability in private.

## License

This project is open-source software licensed under the [MIT License](LICENSE).

- **Author & Creator:** [Davide Di Criscito](https://github.com/dcdavidev)
- **Copyright:** © 2026 Davide Di Criscito and contributors.
