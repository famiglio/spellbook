# Contributing

Thank you for helping improve spellbook. This guide explains how to propose a change.

## Follow the Standards

Every contribution must follow the [Famiglio standards](./docs/standards/README.md) that this project applies. They cover commits, pull requests, quality checks, code, security, and tools. Read the ones that apply to your change before you start, for example:

- [Git commits](./docs/standards/commit-change.md) and [Conventional commits](./docs/standards/writing-commit-messages.md)
- [Pull requests and reviews](./docs/standards/review-pull-request.md)
- [Quality checks](./docs/standards/run-quality-checks.md)
- [Changesets](./docs/standards/version-with-changesets.md)
- [TypeScript modules](./docs/standards/writing-typescript-modules.md) and [Code comments with JSDoc](./docs/standards/write-jsdoc.md)

A pull request that does not follow them is asked to change before it is merged.

## Ways to Contribute

- **Report a bug:** [open an issue](https://github.com/famiglio/spellbook/issues/new) with the package name and version, what you did, what you expected and what happened. Include the smallest configuration that shows the problem.
- **Suggest a feature:** open an issue that describes the problem you want to solve before you write the code, so that we can agree on the approach.
- **Fix or improve something:** open a pull request. For anything larger than a small fix, open an issue first.
- **Report a security problem:** do not open a public issue. Follow the [security policy](./SECURITY.md).

## Set Up the Repository

You need Node.js 26 or later (see `.nvmrc`), pnpm (the version in the `packageManager` field of `package.json`), and Git.

```bash
git clone https://github.com/YOUR-USERNAME/spellbook.git
cd spellbook
pnpm install
pnpm build
```

`pnpm install` also installs the Git hooks with Lefthook. `pnpm build` is needed once after you clone: the repository lints and formats itself with its own packages, which are loaded from their `dist/` folders.

## Make a Change

1. Fork the repository and clone your fork, as described above. Replace `YOUR-USERNAME` with your GitHub username.
2. Create a branch from `main`:

   ```bash
   git switch -c fix/import-groups
   ```

3. Make your change. Add or update the tests, and update the package README when the behaviour of a package changes.
4. Check your change:

   ```bash
   pnpm build
   pnpm lint
   pnpm test
   ```

   `pnpm lint:fix` fixes most lint and formatting problems for you.

5. If users of a package will notice the change, add a [changeset](./docs/standards/version-with-changesets.md):

   ```bash
   pnpm changeset
   ```

6. Commit with a [Conventional Commit](./docs/standards/writing-commit-messages.md) message. The interactive prompt writes one for you:

   ```bash
   pnpm commit
   ```

7. Push your branch and open a pull request against `main`. Describe what changed and why, and link the issue that it closes.

CI runs the same checks on your pull request. The Git hooks check your work at each step: the staged files are linted, formatted and spell-checked before each commit, and the commit message is checked by Commitlint. The full lint and the tests run in CI only, so run `pnpm lint` and `pnpm test` before you push to catch problems early.

## Pull Request Checklist

- [ ] The change follows the [standards](./docs/standards/README.md).
- [ ] `pnpm build`, `pnpm lint` and `pnpm test` pass.
- [ ] New features and bug fixes have tests.
- [ ] Changes that users will notice have a changeset (`pnpm changeset`).
- [ ] Each commit message follows the [Conventional Commits](./docs/standards/writing-commit-messages.md) format.
- [ ] New and changed exports have JSDoc comments.
- [ ] The package README describes any change to the package's behaviour or options.
- [ ] New dependencies use a version from the pnpm catalog (`catalog:`) when other packages share them.

## License

By contributing, you agree that your contributions are licensed under the [MIT License](./LICENSE) of this repository.
