# @famiglio/commitlint-config

<!-- cspell:ignore joshbolduc -->

A shareable Commitlint configuration that enforces [Conventional Commits](https://www.conventionalcommits.org/) and accepts the names of your workspace packages as commit scopes.

## Install

```sh
pnpm add -D @famiglio/commitlint-config @commitlint/cli
```

Peer dependency: `@commitlint/cli` 21.

## Usage

Create `commitlint.config.mjs` in the project root:

```js
export { default } from '@famiglio/commitlint-config';
```

The package also has a file ready, with the type of the configuration. To copy it:

```sh
cp -n node_modules/@famiglio/commitlint-config/assets/commitlint.config.mjs commitlint.config.mjs
```

Check the last commit message:

```sh
pnpm exec commitlint --from HEAD~1 --to HEAD --verbose
```

To check every commit message, run Commitlint from a `commit-msg` Git hook. With [Lefthook](https://lefthook.dev):

```yaml
commit-msg:
  jobs:
    - name: 'commitlint'
      run: 'pnpm exec commitlint --edit {1}'
```

## VS Code

Install the [commitlint](https://marketplace.visualstudio.com/items?itemName=joshbolduc.commitlint) extension (`joshbolduc.commitlint`). To recommend it to everyone who opens the project, add it to `.vscode/extensions.json`:

```json
{
  "recommendations": ["joshbolduc.commitlint"]
}
```

The extension needs no settings: it reads your `commitlint.config.*` and checks the commit message as you type it in the Source Control view, before you commit.

## Rules

The configuration extends `@commitlint/config-conventional`, which is installed with the package and loaded by its absolute path, so you do not install it yourself. It sets these rules:

| Rule                     | Value                                                                                        |
| ------------------------ | -------------------------------------------------------------------------------------------- |
| `type-enum`              | `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `chore`, `ci`, `build`, `revert` |
| `scope-enum`             | `release`, your extra scopes and the names of the workspace packages; off with no packages   |
| `subject-empty`          | Never                                                                                        |
| `subject-full-stop`      | Never ends with `.`                                                                          |
| `header-max-length`      | 100                                                                                          |
| `body-max-line-length`   | 100                                                                                          |
| `footer-max-line-length` | 100                                                                                          |

The scope is optional. Separate several scopes with `,`, for example `fix(@acme/ui,@acme/api): ...`. Only `,` is a separator, so scoped package names such as `@acme/ui` stay whole.

### Workspace scopes

The allowed scopes are read from the workspace when the configuration loads. The package manager (pnpm, Yarn, npm or Bun) is detected from the `packageManager` field of `package.json` or from the lock files, and asked for the workspace packages. The root package is left out.

If no workspace package is found, `scope-enum` is turned off and any scope is accepted. That happens in a single-package repository, and when the package manager cannot run, for example from a Git client whose `PATH` has no `pnpm`.

To allow more scopes, such as `docs` or `deps`, build the configuration with `createConfig`. The extra scopes are added to the rule and to the prompt. `cwd` sets the folder whose workspace is read, and defaults to the current folder:

```js
import { createConfig } from '@famiglio/commitlint-config';

export default createConfig({ scopes: ['docs', 'deps'] });
```

## Prompt

The configuration also sets the `prompt` field used by interactive commit tools such as `@commitlint/prompt-cli`. The type question lists each commit type with its title and emoji. The scope question lists the workspace packages with the `description` from their `package.json`, and allows selecting several.

The rules and the prompt can be imported on their own:

```js
import { rules } from '@famiglio/commitlint-config/rules';
import { prompt } from '@famiglio/commitlint-config/prompt';
```

## License

[MIT](./LICENSE)
