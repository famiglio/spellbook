# spellbook

🧙‍♂️ Your developer grimoire for effortless DX. Opinionated @famiglio CLIs, configs, plugins, and utilities to cast away boilerplate and ship fast.

## Packages

| Package                                                       | Description                                                                              |
| ------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| [`@famiglio/eslint-plugin`](./packages/eslint-plugin)         | ESLint flat configs for JavaScript, TypeScript, JSON, Markdown, CSS, shell and Next.js.  |
| [`@famiglio/prettier-config`](./packages/prettier-config)     | Prettier rules and plugins, with configs for Astro, Svelte, Tailwind CSS, SQL and nginx. |
| [`@famiglio/ide-config`](./packages/ide-config)               | EditorConfig file, VS Code settings and extension recommendations in one package.        |
| [`@famiglio/editorconfig`](./packages/editorconfig)           | EditorConfig file with the indentation and line rules of the spellbook configs.          |
| [`@famiglio/typescript-config`](./packages/typescript-config) | `tsconfig` presets for building, type checking and testing Node.js, React and web apps.  |
| [`@famiglio/cspell-config`](./packages/cspell-config)         | CSpell configuration for code and docs in five languages.                                |
| [`@famiglio/commitlint-config`](./packages/commitlint-config) | Commitlint rules for Conventional Commits with workspace package scopes.                 |
| [`@famiglio/cz-config`](./packages/cz-config)                 | czg prompt for writing Conventional Commits with workspace package scopes.               |
| [`@famiglio/vscode-config`](./packages/vscode-config)         | VS Code settings and extension recommendations for the spellbook configs.                |
| [`@famiglio/shared-spells`](./packages/shared-spells)         | Shared ignore patterns, import groups, commit types and workspace discovery.             |

Each package README explains how to install and use it.

Coding agents can learn to set up and use these packages with the [spellbook agent skills](./skills/README.md):

```sh
npx skills add famiglio/spellbook
```

## Development

This repository is a pnpm workspace built with Turborepo. It uses its own packages to lint, format and spell-check itself.

You need Node.js (the version in [`.nvmrc`](./.nvmrc)), pnpm (the version in the `packageManager` field of [`package.json`](./package.json)) and Git.

```sh
git clone https://github.com/famiglio/spellbook.git
cd spellbook
pnpm install        # install dependencies and the Git hooks
pnpm build          # build every package
pnpm lint+fmt:check # check the code, the types, the spelling and the formatting
pnpm lint+fmt:fix   # fix the lint problems and format every file
pnpm test           # run the tests of every package
pnpm commit         # write a commit with the interactive prompt
```

Git hooks run ESLint, Prettier and CSpell on staged files and Commitlint on commit messages. CI runs the full lint and the tests on every pull request.

Read the [documentation](./docs/README.md) for the conventions and the integrations of this repository.

Read the [contributing guide](./CONTRIBUTING.md) before you open a pull request, and follow the [code of conduct](./CODE_OF_CONDUCT.md). Report vulnerabilities privately, as described in the [security policy](./SECURITY.md).

---

## License

This project is open-source software licensed under the [MIT License](./LICENSE).

- **Author & Creator**: [Davide Di Criscito](https://github.com/dcdavidev)
- **Copyright**: © 2026 Davide Di Criscito and contributors.

For full license details and permissions, see the [LICENSE](./LICENSE) file.
