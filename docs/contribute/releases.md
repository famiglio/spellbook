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

## Make a Release

1. Update the versions and the changelogs from the pending changesets:

   ```sh
   GITHUB_TOKEN="$(gh auth token)" pnpm release:version
   ```

   This runs `changeset version`. It bumps the `version` of each package, writes its `CHANGELOG.md`, and deletes the changesets. `@changesets/changelog-github` links each entry to its pull request and author, so it needs a GitHub token that can read the repository.

2. Review the changes, then commit them with the `release` scope:

   ```sh
   git commit -am "chore(release): version packages"
   ```

3. Build and publish the packages to npmjs.com, as explained in [Publish to npmjs.com](#publish-to-npmjscom):

   ```sh
   pnpm release:publish
   ```

4. Push the commit and the tags:

   ```sh
   git push --follow-tags
   ```

5. Tag the release with the shared version, and push the tag:

   ```sh
   git tag v1.2.3
   git push origin v1.2.3
   ```

   The tag starts the [Publish to GitHub Packages](../../.github/workflows/publish-github-packages.yml) workflow. It checks that the tag matches the version of the packages, builds and tests them, and publishes them to the GitHub Packages npm registry (`npm.pkg.github.com`). Packages whose version is already there are skipped, so you can run the workflow again from the **Actions** tab.

### Publish to npmjs.com

The packages are published to the public npm registry (`registry.npmjs.org`) from your computer, not from CI.

#### Before you publish

1. Sign in to npm with an account that can publish to the `@famiglio` scope:

   ```sh
   npm login
   ```

2. Check that you are signed in:

   ```sh
   npm whoami
   ```

3. Make sure that the registry for the `@famiglio` scope is npmjs.com. If your user `.npmrc` sends the scope to GitHub Packages, the packages go there instead:

   ```sh
   npm config get @famiglio:registry
   ```

   An empty result, `undefined` or `https://registry.npmjs.org/` is correct.

4. Make sure that the versions are committed (step 2 of [Make a Release](#make-a-release)) and that the working tree is clean.

#### Publish

```sh
pnpm release:publish
```

This runs `turbo run build`, then `changeset publish`. For each package whose version is not on npm yet, `changeset publish`:

- packs the package with pnpm, which replaces `workspace:*` and `catalog:` with real versions,
- publishes it with public access (`access` in `.changeset/config.json` and `publishConfig` in each `package.json`),
- creates a Git tag such as `@famiglio/sbx@1.2.3`.

Packages whose version is already on npm are skipped. If the publish stops halfway, fix the problem and run the command again: it publishes only the remaining packages.

If your account uses two-factor authentication, npm asks for a one-time password. To give it in the command:

```sh
pnpm release:publish --otp 123456
```

A one-time password expires after about 30 seconds. With many packages it can expire before the last one: run the command again with a new password.

To publish a prerelease without making it the `latest` version, give a dist-tag:

```sh
pnpm release:publish --tag next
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
