# Releasing

How `@famiglio/*` packages are versioned and published, following the [releases standard](./standards/releases.md).

## Fixed versioning

[`.changeset/config.json`](../.changeset/config.json) configures fixed versioning with `@changesets/changelog-github` and `access: "public"`: the Spellbook packages share a single version bump and generate changelogs per package.

Use SemVer ([RL-1](./standards/releases.md), [RL-3](./standards/releases.md)):

- `major`: breaking changes (such as removing/renaming exports, changing defaults, or raising minimum Node.js versions)
- `minor`: backward-compatible features or deprecations
- `patch`: backward-compatible bug fixes

## In pull requests

Add a changeset whenever a published package changes for its users ([RL-8](./standards/releases.md)):

```sh
pnpm changeset
```

Changes only to tests, CI workflows, internal scripts, or repository docs do not need a changeset. Write changelog entries clearly for end users, not raw commit messages ([RL-6](./standards/releases.md), [RL-7](./standards/releases.md)).

Before releasing or changing `files`/`exports` in a package manifest, inspect the tarball contents ([RL-10](./standards/releases.md)):

```sh
pnpm build
pnpm preview:packs
```

## Publishing a release

[`release-packages.yml`](../.github/workflows/release-packages.yml) runs on every push to `main`:

1. **Version pull request.** While `.changeset/` holds changesets, a GitHub App opens or updates the `chore(release): ♻️ version packages` pull request. It runs `pnpm release:version`, which runs `changeset version` and formats the changed files. Read the versions and the changelogs, then merge it.
2. **Approval.** After the merge, the packages' version has no `v<version>` tag yet, so the `Publish to npm` job waits in the `npm` environment. Approve it with **Review deployments** on the workflow run.
3. **Publish.** CI builds the packages, prints the contents of each tarball ([RL-10](./standards/releases.md)), and publishes every public package with `pnpm publish --recursive --provenance` through trusted publishing ([RL-11](./standards/releases.md), [RL-13](./standards/releases.md)). A prerelease goes under the `next` tag ([RL-12](./standards/releases.md)). pnpm skips the versions already on npm, so rerunning a failed job publishes only what is missing.
4. **Tag.** CI tags the release commit `v<version>` and creates a GitHub release ([RL-9](./standards/releases.md)).

Only a person merges the version pull request and approves the `npm` environment, never an agent ([AG-10](./standards/ai-agents.md), [RL-15](./standards/releases.md)). No registry token is stored anywhere.

## One-time setup

A person who administers the repository and owns the packages on npm does this once:

1. **Create the GitHub App** in the `famiglio` organization, with no webhook and these repository permissions: Contents (read and write) and Pull requests (read and write). Install it on `famiglio/spellbook` only, and generate a private key. Pull requests that the App opens start the required checks; pull requests opened with `GITHUB_TOKEN` do not.
2. **Create the environments:** `pnpm apply:settings:environments` creates `npm`, which you approve, and `release`, both limited to `main`. Run it with `--dry-run` first.
3. **Store the App** in the `release` environment, then delete the local key file:

   ```sh
   gh variable set RELEASE_APP_CLIENT_ID --env release --body <client ID>
   gh secret set RELEASE_APP_PRIVATE_KEY --env release < <private key file>
   ```

4. **Publish a new package once by hand.** npm adds a trusted publisher only to a package that exists, so a package that was never published, such as `@famiglio/git-config`, needs one manual release from a clean `main`. Log out afterwards, so no token stays on the computer:

   ```sh
   npm login
   pnpm --filter @famiglio/git-config publish --access public
   npm logout
   ```

5. **Add the trusted publisher** of each package on npmjs.com, under **Settings → Trusted publishing → GitHub Actions**: organization `famiglio`, repository `spellbook`, workflow `release-packages.yml`, environment `npm`. Then set **Publishing access** to require two-factor authentication and disallow tokens.
