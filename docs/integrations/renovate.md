# Renovate

[Renovate](https://docs.renovatebot.com/) keeps the dependencies of this repository up to date: it opens pull requests that update the npm packages and the GitHub Actions. It runs as a GitHub app on Mend's servers. The command-line tool (CLI) is only needed to check the configuration or to try a change to it on your computer.

## The GitHub app

The [Renovate app](https://github.com/apps/renovate) is installed on the `famiglio` organization, for every repository. [`.github/renovate.json5`](../../.github/renovate.json5) configures it:

- It opens pull requests on Mondays before 6am UTC, with the `dependencies` label.
- It waits 3 days after a release before it proposes it, so a compromised version can be yanked first.
- It groups the minor and patch updates of npm in one pull request, and those of GitHub Actions in another, and pins the actions to commit SHAs.
- It refreshes the transitive dependencies in `pnpm-lock.yaml` once a week.
- It bumps the ranges of the pnpm catalog, but widens the `peerDependencies` ranges, which are part of the public API of the packages. A new major of `typescript` waits for your approval on the Dependency Dashboard.
- It never changes the `engines` ranges, and skips the nightly builds of TypeScript 7.
- Its commit messages start with `build:`, or `ci:` for GitHub Actions, so they pass Commitlint.
- It never merges a pull request by itself.

Renovate keeps an issue named **Dependency Dashboard** open in the repository. It lists the pending updates, and lets you start one before its schedule by ticking its box.

## Open the Mend dashboard

Mend shows the jobs of Renovate, their logs, and the repositories it can access:

1. Open [developer.mend.io](https://developer.mend.io/).
2. Sign in with GitHub.
3. Choose the `famiglio` organization, then the repository.

Read the logs of the last job there when Renovate opens no pull request, or no Dependency Dashboard: they say whether the repository is disabled or the configuration has an error.

## Install the CLI

The CLI is the `renovate` package on npm, and needs Node.js. Run it without installing it:

```sh
npx --package renovate -- renovate-config-validator --version
```

Or install it as a global package of your Node.js version:

```sh
npm install --global renovate
```

The package is large, and you need it only to check or try the configuration.

## Sign in

The GitHub app needs no sign-in from you: Mend runs it with the app's permissions. The CLI needs a GitHub token only to look up new versions locally, and to avoid the rate limits of anonymous requests. Pass the token of the GitHub CLI in the environment of the one command that needs it, as in [Try it locally](#try-it-locally), and never write it in a file:

```sh
GITHUB_COM_TOKEN="$(gh auth token)" npx --package renovate -- renovate --platform=local
```

The validator below needs no token.

## Validate the configuration

After you change `.github/renovate.json5`, check it from the root of the repository:

```sh
npx --package renovate -- renovate-config-validator --strict
```

Without a file name, the validator finds `.github/renovate.json5` and checks it as the configuration of a repository. Do not pass the file name: the validator would check it as the global configuration of a Renovate server, which has other options. It prints the errors, or "Config validated successfully". `--strict` also fails on settings that Renovate has replaced, so the file stays current.

## Try it locally

To see which updates Renovate would propose, without opening any pull request, run it on your working copy:

```sh
GITHUB_COM_TOKEN="$(gh auth token)" LOG_LEVEL=debug npx --package renovate -- renovate --platform=local
```

It reads the configuration and the manifests of the repository, looks up new versions, and prints the updates in the log. It changes no files.
