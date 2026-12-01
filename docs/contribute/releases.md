# Releases

This guide explains how changes are recorded with [Changesets](https://github.com/changesets/changesets) and how the packages are versioned and published.

## Versioning

All the published packages share one version. They are listed in the `fixed` group of [`.changeset/config.json`](../../.changeset/config.json), so a release bumps every package to the same version, even the packages that did not change. A new package must be added to that list.

The versions follow [Semantic Versioning](https://semver.org):

| Bump    | When                                                                     |
| ------- | ------------------------------------------------------------------------ |
| `major` | A change that can break a project that uses the package.                 |
| `minor` | A new feature, rule, option or file that does not break existing setups. |
| `patch` | A bug fix, or a change that users do not notice.                         |

## Add a Changeset

Add a changeset to every pull request that changes what users of a package get. Changes to the tests, the documentation of the repository or the tooling of the root do not need one.

```sh
pnpm changeset
```

The prompt asks which packages changed, the kind of bump for each one, and a summary. It writes a Markdown file to `.changeset/`. Commit it with your change.

Write the summary for the users of the package: say what changed and what they need to do, in the imperative mood. The summary becomes the changelog entry.

```md
---
'@famiglio/sbx': minor
---

Add `sbx init lefthook`, which creates a `lefthook.yml` for the tools of the project.
```

To check which packages the pending changesets bump:

```sh
pnpm changeset status
```

If there is no pending changeset when you release, [drpx](../../packages/drpx/README.md) writes one for every package, with the bump that it reads from the Conventional Commits since the last tag (`feat` is a `minor` bump, a breaking change a `major` one) and the summary `chore(release): automated <bump> release bump`. Add your own changesets to get useful changelog entries.

## Make a Release

`pnpm release:publish` makes the whole release with [drpx](../../packages/drpx/README.md), configured in [`.config/drpx.yml`](../../.config/drpx.yml). It runs `turbo run build`, then `drpx`, with the Changesets engine (`engine: changeset`). Do not run `changeset version` yourself: drpx runs it.

1. Check what the release would do. A dry run changes nothing:

   ```sh
   pnpm release:publish --dry-run
   ```

2. Make the release:

   ```sh
   GITHUB_TOKEN="$(gh auth token)" pnpm release:publish
   ```

   drpx then:
   1. checks that the working tree is clean and in sync with `origin`, and that you are signed in to the registry (`npm whoami`);
   2. uses the pending changesets, or writes one as described in [Add a Changeset](#add-a-changeset), and runs `changeset version`, which bumps every package to the same version (the `fixed` group), writes the `CHANGELOG.md` files and deletes the changesets. `@changesets/changelog-github` links each entry to its pull request and author, so it needs a GitHub token that can read the repository: hence `GITHUB_TOKEN`;
   3. checks that the new version is greater than the one on the registry;
   4. builds the packages;
   5. commits the changes as `chore(release): bump to vX.Y.Z`, creates the annotated tag `vX.Y.Z`, and pushes both to `origin`;
   6. publishes each package with `pnpm publish`, which replaces `workspace:*` and `catalog:` with real versions.

3. The pushed `vX.Y.Z` tag starts the [Publish to GitHub Packages](../../.github/workflows/publish-github-packages.yml) workflow. It checks that the tag matches the version of the packages, builds and tests them, and publishes them to the GitHub Packages npm registry (`npm.pkg.github.com`). Packages whose version is already there are skipped, so you can run the workflow again from the **Actions** tab.

To choose the bump instead of reading it from the commits, pass `--patch`, `--minor` or `--major`, for example `pnpm release:publish --major`. Run `pnpm exec drpx --help` for the other options.

### Publish to npmjs.com

The packages are published to the public npm registry (`registry.npmjs.org`) from your computer, not from CI.

#### Before you publish

1. Sign in to npm with an account that can publish to the `@famiglio` scope:

   ```sh
   npm login
   ```

   drpx needs the login in two places. It checks it with `npm whoami`, which reads only `~/.npmrc`, and it publishes with `pnpm publish`, which reads `~/.npmrc` too. `npm login` saves the token in `~/.npmrc`, so it covers both. `pnpm login` saves it in `~/.config/pnpm/auth.ini` instead, which npm does not read: with only `pnpm login`, drpx stops because you are not signed in.

2. Check that both tools see the same account:

   ```sh
   npm whoami
   pnpm whoami
   ```

3. Make sure that the registry for the `@famiglio` scope is npmjs.com. drpx chooses the registry from the project and user `.npmrc` files and passes it to `pnpm publish`, so if your user `.npmrc` sends the scope to GitHub Packages, the packages go there instead:

   ```sh
   npm config get @famiglio:registry
   ```

   An empty result, `undefined` or `https://registry.npmjs.org/` is correct.

4. Make sure that you are on `main`, up to date with `origin`, and that the working tree is clean: drpx stops otherwise.

#### Two-factor authentication

If your account uses two-factor authentication, drpx asks for the one-time password in the terminal when npm needs it. To give it in the command:

```sh
pnpm release:publish --otp 123456
```

A one-time password expires after about 30 seconds. If npm still refuses to publish directly, drpx stages the release with `npm stage publish` and prints the `npm stage approve` command to run.

To publish a prerelease without making it the `latest` version, give a dist-tag:

```sh
pnpm release:publish --prerelease --tag next
```

#### If the publish stops halfway

drpx commits, tags and pushes the new version before it publishes, and it does not skip the packages that are already on the registry. Do not run `pnpm release:publish` again: it would bump the version a second time. Publish the missing packages one by one instead:

```sh
pnpm --filter @famiglio/sbx publish --access public
```

#### Check the release

```sh
npm view @famiglio/sbx version
```

The result must be the new version. Do the same for any other package to check it.

### Install from GitHub Packages

The packages are also on GitHub Packages. To install them from there instead of npmjs.com, add this to the `.npmrc` of the project, with a GitHub token that has the `read:packages` scope:

```ini
@famiglio:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${GITHUB_TOKEN}
```
