# spellbook

🧙‍♂️ Your developer grimoire for effortless DX. Opinionated @famiglio CLIs, configs, plugins, and utilities to cast away boilerplate and ship fast.

## Packages

| Package                                                           | Description                                                                              |
| ----------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| [`@famiglio/eslint-plugin`](./packages/eslint-plugin)             | ESLint flat configs for JavaScript, TypeScript, JSON, Markdown, CSS, shell and Next.js.  |
| [`@famiglio/prettier-config`](./packages/prettier-config)         | Prettier rules and plugins, with configs for Astro, Svelte, Tailwind CSS, SQL and nginx. |
| [`@famiglio/editorconfig`](./packages/editorconfig)               | EditorConfig file with the indentation and line rules of the spellbook configs.          |
| [`@famiglio/typescript-config`](./packages/typescript-config)     | `tsconfig` presets for building, type checking and testing Node.js, React and web apps.  |
| [`@famiglio/cspell-config`](./packages/cspell-config)             | CSpell configuration for code and docs in five languages.                                |
| [`@famiglio/commitlint-config`](./packages/commitlint-config)     | Commitlint rules for Conventional Commits with workspace package scopes.                 |
| [`@famiglio/cz-config`](./packages/cz-config)                     | czg prompt for writing Conventional Commits with workspace package scopes.               |
| [`@famiglio/vscode-config`](./packages/vscode-config)             | VS Code settings and extension recommendations for the spellbook configs.                |
| [`@famiglio/sbx`](./packages/sbx)                                 | The `spellbookx` (`sbx`) CLI: `sbx init` sets up the configs in a project.               |
| [`@famiglio/shared-spells`](./packages/shared-spells)             | Shared ignore patterns, import groups, commit types and workspace discovery.             |
| [`@famiglio/vuoto`](./packages/vuoto)                             | The `vuoto` CLI and API: finds and fixes invisible and unusual Unicode whitespace.       |
| [`@famiglio/drpx`](./packages/drpx)                               | The `drpx` CLI and API: versions, tags and publishes packages to npm and JSR.            |
| [`@famiglio/eslint-plugin-vuoto`](./packages/eslint-plugin-vuoto) | ESLint rules that report and fix invisible and unusual Unicode whitespace.               |

Each package README explains how to install and use it.

Coding agents can learn to set up and use these packages with the [spellbook agent skills](./.agents/README.md):

```sh
npx skills add famiglio/spellbook
```

## Development

This repository is a pnpm workspace built with Turborepo. It uses its own packages to lint, format and spell-check itself.

```sh
pnpm install  # install dependencies and the Git hooks
pnpm build    # build every package
pnpm lint     # ESLint, type checks, formatting and spelling
pnpm lint:fix # fix what can be fixed automatically
pnpm test     # run the tests of every package
pnpm commit   # write a commit with the interactive prompt
```

Git hooks run ESLint, Prettier and CSpell on staged files and Commitlint on commit messages. CI runs the full lint and the tests on every pull request.

Read the [contributing guide](./docs/CONTRIBUTING.md) before you open a pull request, and follow the [code of conduct](./docs/CODE_OF_CONDUCT.md). Report vulnerabilities privately, as described in the [security policy](./docs/SECURITY.md).

---

## License

This project is open-source software licensed under the [MIT License](./LICENSE).

- **Author & Creator**: [Davide Di Criscito](https://github.com/dcdavidev)
- **Copyright**: © 2026 Davide Di Criscito and contributors.

For full license details and permissions, see the [LICENSE](./LICENSE) file.
