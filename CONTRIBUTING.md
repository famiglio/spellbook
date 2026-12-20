# Contribute to spellbook

Thank you for your help. You can report a bug, suggest an idea, improve the documentation, or change the code. Everyone who takes part follows the [code of conduct](CODE_OF_CONDUCT.md).

## Report a problem or suggest an idea

Look in the [open issues](https://github.com/famiglio/spellbook/issues), or [open a new one](https://github.com/famiglio/spellbook/issues/new/choose) with one of the forms. Include the package name, version, and smallest configuration that reproduces a bug. [Work on an issue](docs/standards/work-on-issue.md) has the rules for writing, choosing, and claiming an issue, and explains the labels.

**Never open a public issue for a security problem.** [Report it privately](SECURITY.md).

## Set up a development environment

These steps set up spellbook on your computer, so that you can change it and contribute back.

### Step 1: Install the tools

1. Install [Git](https://git-scm.com/downloads).
2. Install Node.js in the version that [`.nvmrc`](.nvmrc) names. With [nvm](https://github.com/nvm-sh/nvm), you can do this after Step 2 by running `nvm install` in the repository.
3. Install [pnpm](https://pnpm.io/installation). The version that spellbook uses is in the `packageManager` field of [`package.json`](package.json), and pnpm switches to it by itself.
4. Install the [GitHub CLI](https://cli.github.com/) (`gh`), and sign in with `gh auth login`. You use it to open issues and pull requests from the terminal.

### Step 2: Fork and clone the repository

Go to <https://github.com/famiglio/spellbook> and click **Fork**. Then clone your fork, with your GitHub username in place of `YOUR_USERNAME`:

```sh
git clone https://github.com/YOUR_USERNAME/spellbook.git
cd spellbook
```

If you can push to `famiglio/spellbook`, clone it directly and skip Step 3.

### Step 3: Add the upstream remote

The _upstream_ is the main repository. Add it so that you can pull the latest changes:

```sh
git remote add upstream https://github.com/famiglio/spellbook.git
```

To update your `main` branch later:

```sh
git switch main
git pull --ff-only upstream main
```

### Step 4: Install the dependencies

```sh
pnpm install
```

This also installs the Git hooks via Lefthook. They reinstall dependencies for you when a merge or a change of branch updates `pnpm-lock.yaml`.

### Step 5: Build the workspace packages

```sh
pnpm build
```

Spellbook lints, formats, and spell-checks itself with its own workspace packages loaded from `dist/`. Run `pnpm build` once after cloning and again whenever you change files under `packages/`.

### Step 6: Run the checks

```sh
pnpm lint+fmt:check
pnpm lint:spelling
pnpm lint:types
pnpm test
```

On a fresh clone of `main`, every command ends without errors. If any check fails, confirm that `node --version` matches `.nvmrc`, then run `pnpm install` and `pnpm build` again.

### Step 7: Set up your editor (optional)

In Visual Studio Code, open the repository and accept the recommended extensions. The shared settings in `.vscode/` format files with Prettier on save and show ESLint, CSpell, and TypeScript diagnostics as you type. Every check also runs from the terminal, so any editor works.

## Make a change

1. [Set up a development environment](#set-up-a-development-environment).
2. Check open work (`git status --short`, `gh issue list`, `gh pr list`) and claim or open an issue as [Work on an issue](docs/standards/work-on-issue.md) says. A small change does not need an issue.
3. Create a branch from an up-to-date `main`, named `<type>/<issue>-<slug>`, such as `feat/14-dark-theme`, or `<type>/<slug>` without an issue.
4. Make the change. [AGENTS.md](AGENTS.md#before-you-edit) lists the standard for each kind of file, for people too. Update tests, the package `README.md`, and the companion skill in `skills/` when a package's behavior or options change.
5. Rebuild if you changed `packages/`, then run the checks:

   ```sh
   pnpm build
   pnpm lint+fmt:fix
   pnpm lint+fmt:check
   pnpm lint:spelling
   pnpm lint:types
   pnpm test
   ```

6. Stage explicit files, read `git diff --cached`, and commit with `pnpm commit`.
7. Push the branch, and open a draft pull request with one `Closes #N` line for each issue it finishes. Tick completed step boxes in any plan issue, and let the pull request merge close the issues. Mark the pull request as ready when all checks pass.

[Pull requests](docs/standards/pull-requests.md) has the rules for the branch, the description, the review, and the merge.

### Add a changeset

When your change matters to users of a published package, add a changeset in the same pull request:

```sh
pnpm note:change
```

Choose how much the version grows, as [Releases](docs/standards/releases.md#matching-version) says, and write what changes for users. All nine public packages share one version (`fixed` in [`.changeset/config.json`](.changeset/config.json)), so a bump of one package bumps them all. Commit the file that `pnpm note:change` creates in `.changeset/`.

### Release a new version

A GitHub Actions workflow (`.github/workflows/release-packages.yml`) prepares and publishes each release after pushes to `main`, with a person approving each release:

1. When `main` has changesets in `.changeset/`, the **Version packages** job uses the GitHub App token from the `release` environment (`RELEASE_APP_CLIENT_ID` and `RELEASE_APP_PRIVATE_KEY`) to run `pnpm bump:version` and open or update the `chore(release): ♻️ version packages` pull request.
2. A maintainer reviews the version bumps and changelogs, then merges the version pull request.
3. On the next push to `main`, **Check release** confirms that every public package shares one version and checks whether `v<version>` is already tagged. Prerelease versions (such as `6.0.0-alpha.1`) publish to the `next` npm dist-tag; stable versions publish to `latest`.
4. **Publish to npm** waits for a required reviewer to approve the `npm` environment. After approval, it builds the packages, prints each tarball preview with `pnpm preview:packs`, and publishes with `pnpm publish --recursive --provenance --access public` using OIDC trusted publishing.
5. **Tag the release** creates the `v<version>` Git tag and GitHub release with generated notes.

## Scripts

Run a script with `pnpm <script>`:

| Script                       | What it does                                                                                                        | Changes files |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------- | ------------- |
| `build`                      | Builds all compiled workspace packages with Turborepo, and writes `packages/prettier-config/assets/.prettierignore` | Yes           |
| `lint+fmt:check`             | Runs `lint`, then `fmt`                                                                                             | No            |
| `lint+fmt:fix`               | Runs `lint:fix`, then `fmt:fix`                                                                                     | Yes           |
| `lint`                       | Checks the repository with ESLint                                                                                   | No            |
| `lint:fix`                   | Fixes what ESLint can fix across the repository                                                                     | Yes           |
| `lint:spelling`              | Checks spelling across the repository with CSpell                                                                   | No            |
| `lint:types`                 | Type-checks root `scripts/` and every workspace package via Turborepo                                               | No            |
| `lint:commit`                | Checks commit messages from `origin/main` to `HEAD` with Commitlint                                                 | No            |
| `fmt`                        | Checks formatting with Prettier                                                                                     | No            |
| `fmt:fix`                    | Formats every supported file with Prettier                                                                          | Yes           |
| `test`                       | Runs package tests and script tests                                                                                 | No            |
| `test:packages`              | Runs Vitest tests across workspace packages via Turborepo                                                           | No            |
| `test:scripts`               | Runs Vitest tests for `scripts/`                                                                                    | No            |
| `test:coverage`              | Runs package tests and script tests with coverage                                                                   | No            |
| `test:coverage:packages`     | Runs workspace package tests with coverage via Turborepo                                                            | No            |
| `test:coverage:scripts`      | Runs `scripts/` tests with coverage                                                                                 | No            |
| `validate:configs`           | Runs all `validate:config:*` checks                                                                                 | No            |
| `validate:config:coderabbit` | Checks `.coderabbit.yaml` with the CodeRabbit CLI (`coderabbit` must be installed)                                  | No            |
| `validate:config:lefthook`   | Checks `.config/lefthook.yml` with Lefthook                                                                         | No            |
| `validate:config:renovate`   | Checks `.github/renovate.json5` with `renovate-config-validator --strict`                                           | No            |
| `validate:skills`            | Checks every `SKILL.md` in `skills/` against the Agent Skills spec and `docs/standards/skills.md`                   | No            |
| `sync`                       | Runs `sync:gitattributes`, `sync:license`, and `sync:prettierignore`                                                | No            |
| `sync:gitattributes`         | Checks that root `.gitattributes` matches `packages/git-config/.gitattributes`                                      | No            |
| `sync:license`               | Checks that the `LICENSE` of every package matches root `LICENSE`                                                   | No            |
| `sync:prettierignore`        | Checks that root `.prettierignore` matches `packages/prettier-config/assets/.prettierignore`                        | No            |
| `sync:fix`                   | Copies the files that `sync` checks                                                                                 | Yes           |
| `sync:version`               | Runs `sync:version:node` and `sync:version:pnpm`                                                                    | No            |
| `sync:version:node`          | Checks that `.nvmrc` and `engines.node` match the latest LTS release in their Node.js major                         | No            |
| `sync:version:pnpm`          | Checks that `packageManager` matches the latest release in its pnpm major                                           | No            |
| `sync:fix:version`           | Runs `sync:fix:version:node`, then `sync:fix:version:pnpm`                                                          | Yes           |
| `sync:fix:version:node`      | Updates `.nvmrc` and `engines.node` within the same LTS major                                                       | Yes           |
| `sync:fix:version:pnpm`      | Updates `packageManager`, `pnpm-lock.yaml`, and local pnpm within the same major                                    | Yes           |
| `preview:packs`              | Runs `pnpm pack --dry-run` in every workspace package via Turborepo                                                 | No            |
| `commit`                     | Runs the interactive `czg` prompt and commits staged files                                                          | No            |
| `note:change`                | Runs the interactive Changesets prompt and writes a changeset file in `.changeset/`                                 | Yes           |
| `bump:version`               | Applies pending changesets to package versions and changelogs, then formats with `fmt:fix`                          | Yes           |

- `lint:js`, `lint:json`, `lint:md`, and `lint:shell` check one file kind; put `fix` before the kind (such as `lint:fix:md`) to fix it. [package.json](docs/standards/packagejson.md) explains the naming pattern.
- `validate:config:renovate` runs via `pnpm dlx` and allows install scripts for `core-js-pure`, `dtrace-provider`, `protobufjs`, and `re2` so Renovate validates regular expressions accurately.
- `sync:version:node` and `sync:fix:version:node` check LTS releases in the current major. Pass `--allow-major` to move to a newer LTS major (`engines.node` holds the major range; `.nvmrc` holds the exact version).
- `sync:fix:version:pnpm` stays within the current major unless you pass `--allow-major` after reviewing release notes.
- `bump:version` queries GitHub for pull request links via `@changesets/changelog-github`, so it needs `GITHUB_TOKEN` when run locally.

## Git hooks

Defined in [`.config/lefthook.yml`](.config/lefthook.yml):

| Hook                             | What it does                                                                                                                                 |
| -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `pre-commit`                     | Rebuilds `dist/` when missing or when `packages/` files are staged, then runs ESLint `--fix`, Prettier `--write`, and CSpell on staged files |
| `commit-msg`                     | Builds `@famiglio/commitlint-config` if missing, then checks the commit message with Commitlint                                              |
| `post-merge` and `post-checkout` | Run `pnpm install` when `pnpm-lock.yaml` changed                                                                                             |

When a hook blocks a commit, fix the reported problem, stage the updated files, and commit again.

## What we look for

- **One topic per pull request.**
- **A Conventional Commits title** (with the type emoji from `cz.config.mjs`, such as `feat(@famiglio/eslint-plugin): ✨ add a rule`), because squash merge uses the title as the commit message on `main`.
- **Tests** for new behavior and bug fixes, as [Testing](docs/standards/testing.md) says.
- **JSDoc comments** on new and changed public exports.
- **Documentation and skills in the same pull request:** update the package `README.md`, companion skill in `skills/`, and [Architecture](ARCHITECTURE.md) when behavior or structure changes, and add a changeset when users will notice.
- **Shared dependency versions** kept in the `catalog:` of `pnpm-workspace.yaml` when multiple packages use them.

A maintainer reviews the pull request and merges it with a squash merge. CodeRabbit, an AI reviewer, may comment too: check its suggestions against the code, fix real issues, or explain why a suggestion does not apply.

## Use AI tools

You can use an AI agent. Agents read [`AGENTS.md`](AGENTS.md) for the rules of this repository. You are responsible for what you submit, so read and understand every line before you ask for a review.

## License

Your contributions are published under the [MIT License](LICENSE) of this repository.
