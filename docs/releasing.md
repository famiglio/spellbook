<!-- cspell:ignore drpx -->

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

[`package.json`](../package.json) defines `"release:publish": "drpx"`, configured by [`.config/drpx.yml`](../.config/drpx.yml) (`engine: changeset`, `conventionalCommits: true`, `allowDirty: false`).

Only a person publishes a release, never an agent ([AG-10](./standards/ai-agents.md), [RL-15](./standards/releases.md)).
