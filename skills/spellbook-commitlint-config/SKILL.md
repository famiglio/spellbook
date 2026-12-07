---
name: spellbook-commitlint-config
description: Set up and use Commitlint with @famiglio/commitlint-config to enforce Conventional Commits with workspace package scopes. Covers the rules, the commit types, how scopes are discovered in a monorepo, the commit-msg hook, checking commits in CI, and writing commit messages that pass. Use when the user works on commitlint.config.*, a commit-msg hook, or commit messages in a project that uses the spellbook configs.
---

# spellbook Commitlint

This skill sets up commit message checks with **`@famiglio/commitlint-config`**, which enforces [Conventional Commits](https://www.conventionalcommits.org/) and accepts the names of the workspace packages as scopes.

To set up the whole suite, use the `spellbook-setup` skill (`sbx init commitlint lefthook`). To write commits interactively, use the `spellbook-cz-config` skill: it uses the same types and scopes.

## 1. Install

```sh
pnpm add -D @famiglio/commitlint-config @commitlint/cli @commitlint/config-conventional
```

Peer dependency: `@commitlint/cli` 21.

## 2. Configuration

Create `commitlint.config.mjs` in the project root:

```js
export { default } from '@famiglio/commitlint-config';
```

To change a rule, spread the configuration:

```js
import config from '@famiglio/commitlint-config';

export default {
  ...config,
  rules: {
    ...config.rules,
    'body-max-line-length': [2, 'always', 120],
  },
};
```

The rules and the prompt can also be imported on their own: `@famiglio/commitlint-config/rules` (`rules`) and `@famiglio/commitlint-config/prompt` (`prompt`).

## 3. Rules

The configuration extends `@commitlint/config-conventional` and sets:

| Rule                     | Value                                                                                        |
| ------------------------ | -------------------------------------------------------------------------------------------- |
| `type-enum`              | `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `chore`, `ci`, `build`, `revert` |
| `scope-enum`             | `release` and the names of the workspace packages                                            |
| `subject-empty`          | Never                                                                                        |
| `subject-full-stop`      | Never ends with `.`                                                                          |
| `header-max-length`      | 72                                                                                           |
| `body-max-line-length`   | 100                                                                                          |
| `footer-max-line-length` | 100                                                                                          |

### Scopes

- The scope is optional.
- The allowed scopes are read from the workspace when the configuration loads: the package manager (pnpm, Yarn, npm or Bun) is detected from the `packageManager` field of `package.json` or from the lock files, and asked for the workspace packages. The root package is left out.
- Without a workspace, only `release` is allowed.
- Separate several scopes with `,`: `fix(@acme/ui,@acme/api): ...`. Only `,` is a separator, so scoped names such as `@acme/ui` stay whole.

## 4. Writing Commit Messages

When you write a commit message in a project that uses this configuration:

1. Pick the type that matches the change (`feat` for a feature, `fix` for a bug fix, `docs`, `refactor`, `test`, `chore`, `ci`, `build`, ...).
2. In a monorepo, use the name of the changed package as the scope, exactly as in its `package.json`, for example `fix(@acme/ui): ...`. Use `release` for version bumps. Leave the scope out for changes to the workspace root.
3. Write the subject in the imperative, without a full stop, and keep the header at 72 characters or less.
4. Wrap the body and the footer at 100 characters.

```text
feat(@acme/ui): add a dark theme to the button
```

Check the message before you commit: `echo '<message>' | pnpm exec commitlint --verbose`.

## 5. Git Hook and CI

Run Commitlint from a `commit-msg` hook. With Lefthook:

```yaml
commit-msg:
  jobs:
    - name: 'commitlint'
      run: 'pnpm exec commitlint --edit {1} --verbose'
      fail_text: 'Use Conventional Commits, for example "feat: add a page".'
```

`sbx init lefthook` writes this job when Commitlint is set up.

To check commits in CI or by hand:

- The last commit: `pnpm exec commitlint --from HEAD~1 --to HEAD --verbose`
- A pull request: `pnpm exec commitlint --from origin/main --to HEAD --verbose`

## 6. VS Code

Recommend `joshbolduc.commitlint` in `.vscode/extensions.json`. It needs no settings: it reads `commitlint.config.*` and checks the commit message in the Source Control view before you commit.

## Troubleshooting

| Message                               | Fix                                                                                                        |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `scope must be one of [...]`          | Use a package name from the list, `release`, or no scope.                                                  |
| A new package is not an allowed scope | Add it to the workspace (`pnpm-workspace.yaml` or `workspaces`), give it a `name`, and run `pnpm install`. |
| `header must not be longer than 72 …` | Shorten the subject, or move the details to the body.                                                      |
| `type must be one of [...]`           | Use one of the types in section 3.                                                                         |

<!-- cspell:ignore joshbolduc -->
