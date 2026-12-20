# Changesets

This folder holds the [changesets](https://github.com/changesets/changesets) of the pending release. Each changeset is a Markdown file that names the packages that changed, the kind of version bump, and a summary for the changelog.

Add one with every change that users of a package should know about:

```sh
pnpm note:change
```

All the published packages share one version (`fixed` in [`config.json`](./config.json)), so a bump of one package bumps them all.

See [Contributing](../CONTRIBUTING.md#release-a-new-version) and [Releases](../docs/standards/releases.md) for how a release is made.
