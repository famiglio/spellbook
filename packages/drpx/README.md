# drpx 🧙‍♂️🚀

[![npm version](https://img.shields.io/npm/v/@famiglio/drpx?color=a855f7&style=flat-square)](https://www.npmjs.com/package/@famiglio/drpx)
[![License: MIT](https://img.shields.io/badge/License-MIT-purple.svg?style=flat-square)](LICENSE)
[![Node.js Version](https://img.shields.io/badge/node-%3E%3D26-9333ea.svg?style=flat-square)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Ready-c084fc.svg?style=flat-square)](https://www.typescriptlang.org/)

> **drpx** is an automated release, version bumping, and publishing CLI for single packages and monorepos. Designed with a vibrant purple terminal UI inspired by the [spellbook](https://github.com/famiglio/spellbook) ecosystem.

---

## Table of Contents

- [Overview](#overview)
- [Key Features](#key-features)
- [Installation](#installation)
- [Quick Start](#quick-start)
- [CLI Command-Line Reference](#cli-command-line-reference)
- [Configuration File](#configuration-file)
- [The 7-Step Release Pipeline](#the-7-step-release-pipeline)
- [Registry Resolution (`.npmrc`)](#registry-resolution-npmrc)
- [Engine Auto-Detection](#engine-auto-detection)
- [Monorepo Support](#monorepo-support)
- [CI / CD Integration (GitHub Actions)](#ci--cd-integration-github-actions)
- [Programmatic TypeScript API](#programmatic-typescript-api)
- [AI Agent Skills](#ai-agent-skills)
- [Contributing & Development](#contributing--development)
- [License](#license)

---

## Overview

Publishing npm packages manually or in complex monorepos often involves repetitive, error-prone manual steps:

- Forgetting to verify npm registry authentication (`npm whoami`).
- Attempting to publish an existing or outdated version that the registry rejects with `403 Forbidden` / `version already exists`.
- Forgetting to bump internal dependency versions between workspace packages.
- Overlooking git commit, annotated tagging, or remote branch synchronization.

**drpx** streamlines this entire process into a single command with zero initial configuration required. It inspects your repository, queries registries, determines whether version bumps are necessary, updates changelogs, builds packages, creates annotated Git tags, pushes to remote origin, and publishes packages reliably.

---

## Key Features

- 🔐 **Npm Registry Authentication & Maintainer Checks**: Verifies credentials via `npm whoami` and validates maintainer permissions before publishing.
- 📦 **Automated SemVer Bumping & Conventional Commits**: Automatically analyzes Git history since the previous tag using the Conventional Commits specification to determine whether a `major` (breaking changes), `minor` (features), or `patch` bump is required. Also compares local versions against the registry so that `targetVersion > publishedVersion`.
- 🌐 **Smart Registry Resolution**: Resolves registries automatically from `--registry` flags, project `.npmrc` (including scoped registries like `@my-org:registry`), user-level `~/.npmrc`, or falls back to `https://registry.npmjs.org/`.
- 🦕 **Optional JSR Publishing**: Publish each package to both npm and JSR with `--jsr` or `publishToJsr: true`; JSR versions are checked and synchronized with npm release versions.
- ⚙️ **Automatic Engine Detection**: Automatically detects whether `@changesets/cli` or `release-it` is configured in your project and delegates to them, or runs its zero-dependency built-in engine.
- 🏢 **Monorepo & Standalone Ready**: Automatically detects standalone packages, pnpm workspaces (`pnpm-workspace.yaml`), npm/yarn workspaces (`package.json`), or Lerna. Only packages with `"private": false` (or without `private: true`) are published, sorted topologically according to internal package dependencies.
- 🏷️ **Git & Structured Changelog Automation**: Commits modified files with a Conventional Commit (`chore(release): vX.Y.Z [skip ci]`), generates/prepends `CHANGELOG.md` with structured sections (Breaking Changes, Features, Bug Fixes, etc.), creates annotated Git tags (e.g. `v1.2.0`), and pushes commits and tags to remote origin.
- ⚡ **Safe Dry-Run Mode**: Inspect everything with `--dry-run` without making any git changes or publishing to npm or JSR.
- 🛡️ **CI/CD Ready**: Supports `--provenance` attestation, `--otp` two-factor authentication, and non-interactive CI workflows.
- 🎨 **Purple & Lavender Visuals**: Truecolor ANSI styling with expressive emojis inspired by the Spellbookx suite.
- 🤖 **AI Agent Skills**: Built-in `.agents/skills` enabling AI coding assistants to automatically configure, dry-run, and execute release pipelines.
- 💻 **Full TypeScript Support & Programmatic API**: Use as a CLI binary (`drpx`) or import helper functions and types into your own Node.js/TypeScript scripts.

---

## Installation

You can run `drpx` on-demand using your preferred package runner, or install it locally as a development dependency.

### Using Package Runners (No Installation Needed)

```bash
# Using pnpm
pnpm dlx @famiglio/drpx

# Using npm
npx @famiglio/drpx

# Using yarn
yarn dlx @famiglio/drpx
```

### Local Project Installation

```bash
# Using pnpm
pnpm add -D @famiglio/drpx

# Using npm
npm install --save-dev @famiglio/drpx

# Using yarn
yarn add -D @famiglio/drpx
```

---

## Quick Start

### 1. Scaffold a Configuration File (optional)

`drpx` works with zero configuration, but you can generate a `.config/drpx.json` file to customize the release workflow:

```bash
drpx init
```

This writes a configuration file with the default workflow options:

```json
{
  "conventionalCommits": true,
  "engine": "auto",
  "skipBuild": false,
  "skipGit": false,
  "skipPublish": false,
  "allowDirty": false
}
```

If the file already exists, `drpx init` leaves it untouched. Pass `--force` to overwrite it.

### 2. Add Release Script to `package.json`

```json
{
  "scripts": {
    "release": "drpx",
    "release:dry": "drpx --dry-run",
    "release:minor": "drpx --minor",
    "release:major": "drpx --major"
  }
}
```

### 3. Run a Dry Run

Before making any real changes or publishing, test your setup with `--dry-run`:

```bash
pnpm run release:dry
```

### 4. Publish Your Release

When you are ready to publish:

```bash
pnpm run release
```

---

## CLI Command-Line Reference

```text
🧙 DRPX - Automated Release & Publish CLI 🚀

Usage:
  drpx [options]
  npx drpx [options]
  pnpm exec drpx [options]
```

### Options Table

| Option             | Shorthand | Description                                                     | Default                        |
| :----------------- | :-------- | :-------------------------------------------------------------- | :----------------------------- |
| `--bump <type>`    |           | SemVer increment level: `patch`, `minor`, `major`, `prerelease` | `patch`                        |
| `--patch`          |           | Shortcut for `--bump patch`                                     |                                |
| `--minor`          |           | Shortcut for `--bump minor`                                     |                                |
| `--major`          |           | Shortcut for `--bump major`                                     |                                |
| `--prerelease`     |           | Shortcut for `--bump prerelease`                                |                                |
| `--force-bump`     |           | Force version bump even when local version > registry version   | `false`                        |
| `--summary <text>` | `-m`      | Release summary note (used in commit message & changelog)       | Auto-generated                 |
| `--registry <url>` |           | Target npm registry URL                                         | From `.npmrc` or npmjs.org     |
| `--jsr`            |           | Also publish each package to JSR                                | `false`                        |
| `--no-jsr`         |           | Disable JSR publishing enabled in config                        |                                |
| `--tag <name>`     |           | npm dist-tag (e.g., `latest`, `beta`, `next`)                   | `latest`                       |
| `--access <level>` |           | Package access level: `public` or `restricted`                  | `public`                       |
| `--otp <code>`     |           | Two-factor authentication (2FA) one-time password               |                                |
| `--stage`          |           | Stage only (`npm stage publish`); approve on npm afterwards     | `false` (auto-fallback on 2FA) |
| `--provenance`     |           | Generate npm provenance attestation (useful in CI)              | `false`                        |
| `--config <path>`  | `-c`      | Path to configuration file                                      | `.config/drpx.*`               |
| `--engine <name>`  |           | Release engine: `auto`, `changeset`, `release-it`, `internal`   | `auto`                         |
| `init`             |           | Generate a `.config/drpx.json` file with the default options    |                                |
| `--force`          | `-f`      | Overwrite an existing configuration file (with `init`)          | `false`                        |
| `--dry-run`        | `-d`      | Simulate validations, bumps, build, and publish without changes | `false`                        |
| `--skip-build`     |           | Skip running package build scripts                              | `false`                        |
| `--skip-git`       |           | Skip git commit, tag, and push steps                            | `false`                        |
| `--skip-publish`   |           | Skip publishing packages to npm and JSR                         | `false`                        |
| `--allow-dirty`    |           | Allow release even with uncommitted changes in git repository   | `false`                        |
| `--help`           | `-h`      | Display help screen                                             |                                |
| `--version`        | `-v`      | Display `drpx` version                                          |                                |

---

## Configuration File

Generate a `.config/drpx.json` file with the `init` command:

```bash
drpx init
```

The generated file contains the default workflow options:

```json
{
  "conventionalCommits": true,
  "engine": "auto",
  "skipBuild": false,
  "skipGit": false,
  "skipPublish": false,
  "allowDirty": false
}
```

- `drpx init` never overwrites an existing configuration file. Pass `--force` (`-f`) to regenerate it.
- Use `--config <path>` (`-c`) to write to a custom location.

`drpx` uses [cosmiconfig](https://github.com/cosmiconfig/cosmiconfig) to discover configuration files from the workspace root. Search order is:

1. `.config/drpx.json`
2. `.config/drpx.jsonc`
3. `.config/drpx.yml`
4. `.config/drpx.toml`
5. `drpx.config.json`
6. `drpx.config.jsonc`
7. `drpx.config.yml`
8. `drpx.config.toml`

The default location is `.config/drpx.*`, in any of the supported formats. Root-level `drpx.config.*` files are still found, but only when no `.config/drpx.*` file exists. `drpx init` creates `.config/drpx.json`. You can also use `--config <path>` (`-c`) to load a file from any location.

### Supported Configuration Formats

The following examples show the same workflow settings in each supported format. Use the `.config/drpx.*` path shown in the heading, or put the corresponding `drpx.config.*` file in the workspace root. See [configuration naming conventions and full examples](./docs/config-naming-conventions.md).

#### JSON — `.config/drpx.json` or `drpx.config.json`

```json
{
  "conventionalCommits": true,
  "engine": "auto",
  "skipBuild": false,
  "skipGit": false,
  "skipPublish": false,
  "allowDirty": false
}
```

#### JSONC — `.config/drpx.jsonc` or `drpx.config.jsonc`

```jsonc
{
  // Enable Conventional Commits changelog categorization and release commit formatting
  "conventionalCommits": true,

  // Release engine selection: "auto" | "changeset" | "release-it" | "internal"
  "engine": "auto",

  // Optional custom registry override (defaults to .npmrc or https://registry.npmjs.org/)
  // "registry": "https://registry.npmjs.org/",

  // Pipeline step controls
  "skipBuild": false,
  "skipGit": false,
  "skipPublish": false,
  "allowDirty": false,
}
```

#### YAML — `.config/drpx.yml` or `drpx.config.yml`

```yml
# drpx YAML configuration example (.config/drpx.yml)
conventionalCommits: true
engine: auto
# registry: https://registry.npmjs.org/
skipBuild: false
skipGit: false
skipPublish: false
allowDirty: false
```

#### TOML — `.config/drpx.toml` or `drpx.config.toml`

```toml
# drpx TOML configuration example (.config/drpx.toml)
conventionalCommits = true
engine = 'auto'
# registry = "https://registry.npmjs.org/"
skipBuild = false
skipGit = false
skipPublish = false
allowDirty = false
```

### Publish to JSR as well as npm

JSR publishing is opt-in. Enable it with `drpx --jsr` or set `publishToJsr: true` in a drpx config file. `--no-jsr` disables the config setting for one run. The existing `registry` option and `.npmrc` continue to configure npm; JSR publication runs through the JSR CLI.

Every package published to JSR must include a `jsr.json`, `jsr.jsonc`, `deno.json`, or `deno.jsonc` file with a scoped package name, a SemVer version, and exports. For example:

```json
{
  "name": "@my-scope/my-package",
  "version": "1.2.3",
  "exports": "./src/index.ts"
}
```

When a release is run, drpx compares the highest published version across npm and JSR, then synchronizes the JSR manifest version with the resulting package version. JSR CLI authentication is handled interactively in local runs; GitHub Actions can use JSR's OIDC publishing after linking the JSR package to the GitHub repository and granting `id-token: write`. See the [JSR publishing guide](https://jsr.io/docs/publishing-packages).

JSR publishing works with the built-in engine and version-only engines such as Changesets, Lerna, Bumpp, and Standard-Version. Full-lifecycle delegated engines (`release-it`, `semantic-release`, and `np`) are not supported in dual-publish mode because they handle npm publishing themselves.

---

## The 7-Step Release Pipeline

When executed, `drpx` follows a structured 7-phase release pipeline:

```text
[1/7] 🔍 Pre-Flight Environment Validations
  ├── Check Node.js version (>= 20.0.0)
  ├── Verify clean git working tree (unless --allow-dirty)
  └── Verify git remote origin and sync status

[2/7] 🔐 Registry & Authentication Verification
  ├── Resolve registry from CLI / .npmrc / npmjs.org
  ├── Verify credentials via `npm whoami`
  └── Discover all workspace packages and check publishable status

[3/7] ⚙️ Release Engine Selection
  ├── Auto-detect `@changesets/cli` or `release-it`
  └── Select optimal release strategy (changeset / release-it / internal)

[4/7] 📦 Version Resolution & Registry Inspection
  ├── Fetch latest published version for each package
  ├── Verify user maintainer permissions on registry
  └── Calculate next version: targetVersion > registryVersion

[5/7] 🏗️ Building Packages
  └── Execute build scripts (e.g., `pnpm run build`) unless --skip-build

[6/7] 🏷️ Git Commit, Tag & Push
  ├── Update CHANGELOG.md and package.json files
  ├── Commit changes: "chore(release): vX.Y.Z [skip ci]"
  ├── Create annotated tag: `vX.Y.Z`
  └── Push branch and tag to remote origin (unless --skip-git)

[7/7] 🚀 Publishing Packages to Registries
  ├── Publish to npm with configured access, dist-tag, and provenance
  ├── On EOTP in an interactive terminal, prompt for the OTP and retry the publish
  ├── If the token still cannot publish directly (skipped OTP, CI, stage-only
  │   token), stage the release with `npm stage publish` and print the
  │   `npm stage approve` command
  ├── Optionally publish to JSR after successful npm publishing
  └── Display final formatted summary table
```

---

## Registry Resolution (`.npmrc`)

`drpx` prioritizes your configured registry using the following resolution chain:

1. **CLI Flag**: Value passed directly via `--registry <url>`.
2. **Project Scoped Registry**: Matching `@scope:registry` entry in `<projectRoot>/.npmrc`.
3. **Project Default Registry**: `registry=<url>` in `<projectRoot>/.npmrc`.
4. **User Scoped Registry**: Matching `@scope:registry` entry in `~/.npmrc`.
5. **User Default Registry**: `registry=<url>` in `~/.npmrc`.
6. **Fallback**: `https://registry.npmjs.org/`.

### Example `.npmrc` Configurations

#### Standard Custom Registry

```ini
registry=https://npm.pkg.github.com/
//npm.pkg.github.com/:_authToken=${NODE_AUTH_TOKEN}
```

#### Scoped Monorepo Registry

```ini
@my-org:registry=https://npm.pkg.github.com/
//npm.pkg.github.com/:_authToken=${NODE_AUTH_TOKEN}

# All other unscoped packages go to npmjs
registry=https://registry.npmjs.org/
```

---

## Engine Auto-Detection

`drpx` adapts dynamically to existing release and versioning tooling in your repository:

| Engine                 | When Selected                                                                                          | Behavior                                                                                                                                   |
| :--------------------- | :----------------------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------- |
| **`changeset`**        | Detected when `@changesets/cli` is in dependencies or `.changeset/config.json` exists                  | Automatically creates a release changeset if none exists, runs `changeset version`, then continues build, git tag/push, and publish.       |
| **`release-it`**       | Detected when `release-it` is in dependencies, `.release-it.*` exists, or `package.json#release-it`    | Delegates the release workflow to `release-it` with non-interactive CI flags.                                                              |
| **`semantic-release`** | Detected when `semantic-release` is in dependencies, `.releaserc*` / `release.config.*`, or `#release` | Delegates the release workflow to `semantic-release` (passing `--dry-run` / `--no-ci` when appropriate).                                   |
| **`lerna`**            | Detected when `lerna` is in dependencies or `lerna.json` exists                                        | Executes `lerna version <bump> --yes --no-git-tag-version --no-push`, then continues build, git tag/push, and publish.                     |
| **`bumpp`**            | Detected when `bumpp` is in dependencies or `bump.config.*` exists                                     | Executes `bumpp <bump> --yes --no-commit --no-tag --no-push` and updates `CHANGELOG.md`, then continues build, git tag/push, and publish.  |
| **`standard-version`** | Detected when `commit-and-tag-version` / `standard-version` is in dependencies or `.versionrc*` exists | Executes `commit-and-tag-version` (or `standard-version`) `--release-as <bump> --skip.commit --skip.tag`, then continues the pipeline.     |
| **`np`**               | Detected when `np` is in dependencies, `.np-config.*` exists, or `package.json#np`                     | Delegates the release workflow to `np <bump> --yolo`.                                                                                      |
| **`internal`**         | Default fallback when no third-party release tool is found                                             | Uses the built-in, zero-dependency release engine with SemVer comparison, topological workspace resolution, and direct package publishing. |

You can explicitly force an engine at any time with `--engine <name>` (or `"engine"` in `.config/drpx.*`):

```bash
drpx --engine changeset
drpx --engine lerna
drpx --engine bumpp
drpx --engine internal
```

---

## Monorepo Support

`drpx` automatically identifies workspaces in:

- **pnpm workspaces**: Reads `pnpm-workspace.yaml`.
- **npm / yarn workspaces**: Reads the `workspaces` array in root `package.json`.
- **Lerna**: Reads `packages` from `lerna.json`.

### Topological Dependency Sorting

If package `B` depends on package `A` within the monorepo, `drpx` ensures that package `A` is versioned, built, and published **before** package `B`. Internal dependency version ranges in `package.json` are also automatically updated to match the newly bumped version.

### Filtering Non-Publishable Packages

Packages marked with `"private": true` (such as root monorepo wrappers, example apps, or internal documentation websites) are ignored during publishing.

---

## CI / CD Integration (GitHub Actions)

Here is a recommended GitHub Actions workflow for automated releases:

```yaml
name: Release

on:
  workflow_dispatch:
    inputs:
      bump:
        description: 'Version bump level'
        required: true
        default: 'patch'
        type: choice
        options:
          - patch
          - minor
          - major

permissions:
  contents: write
  id-token: write # Required for npm provenance attestation

jobs:
  release:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout repository
        uses: actions/checkout@v4
        with:
          fetch-depth: 0
          token: ${{ secrets.GITHUB_TOKEN }}

      - name: Install pnpm
        uses: pnpm/action-setup@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: 'pnpm'
          registry-url: 'https://registry.npmjs.org/'

      - name: Install dependencies
        run: pnpm install --frozen-lockfile

      - name: Configure Git
        run: |
          git config user.name "github-actions[bot]"
          git config user.email "github-actions[bot]@users.noreply.github.com"

      - name: Run drpx release
        run: pnpm exec drpx --bump ${{ inputs.bump }} --provenance
        env:
          NODE_AUTH_TOKEN: ${{ secrets.NPM_TOKEN }}
          NPM_TOKEN: ${{ secrets.NPM_TOKEN }}
```

---

## Programmatic TypeScript API

`drpx` exports all core utilities and types, allowing you to build custom release automation scripts:

```typescript
import {
  bumpVersion,
  checkNpmWhoami,
  cli,
  compareSemVer,
  detectEngine,
  fetchNpmRegistryInfo,
  findPackages,
  getDrpxVersion,
  resolveRegistry,
  resolveTargetVersion,
  runInit,
} from '@famiglio/drpx';

// Run the full CLI programmatically
await cli(['--dry-run', '--bump', 'minor']);

// Scaffold a .config/drpx.json with the default workflow options
runInit({ force: true });
console.log(`Config generated by drpx v${getDrpxVersion()}`);

// Inspect registry version for a package
const registry = resolveRegistry('@my-org/my-pkg');
const info = await fetchNpmRegistryInfo('@my-org/my-pkg', registry);

console.log(`Published version: ${info.latestVersion}`);

// Compare and resolve target version
const target = resolveTargetVersion('1.0.0', info.latestVersion, 'patch');
console.log(`Target version to publish: ${target}`);
```

### Exported Types

All TypeScript definitions are exported directly from `drpx`:

- `CliOptions`
- `DrpxConfig`
- `WorkspacePackage`
- `NpmRegistryInfo`
- `VersionBump`
- `PublishResult`
- `SemVer`
- `GitEnvironmentInfo`
- `ReleaseEngine`

---

## AI Agent Skills

`drpx` includes official agent skills conforming to the open [Agent Skills specification](https://github.com/vercel-labs/skills). These skills enable AI coding assistants (such as Antigravity, Cursor, GitHub Copilot, Claude Code, Cline, Windsurf, Zed, and Warp) to automatically configure release scripts, run dry-run simulations, troubleshoot registry permissions, and execute releases without manual prompt engineering.

### Available Skills

| Skill                | Description                                                                                                                                                                                                                | Location                                                                        |
| :------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------ |
| **`spellbook-drpx`** | Guides automated package releasing, SemVer version bumping, Conventional Commits changelog generation, `.npmrc` registry resolution, and npm publishing for single packages and monorepos via CLI and programmatic TS API. | [`.agents/skills/spellbook-drpx`](../../.agents/skills/spellbook-drpx/SKILL.md) |

### Installation

Install the `spellbook-drpx` skill into your project using the `skills` CLI:

```bash
# Add the spellbook-drpx skill to your project
npx skills add famiglio/spellbook --skill spellbook-drpx

# Or install globally for your personal AI assistant across all workspaces:
npx skills add -g famiglio/spellbook --skill spellbook-drpx
```

#### Manual Installation

You can also copy the skill directly into any project's `.agents/skills` directory:

```bash
mkdir -p .agents/skills
git clone --depth 1 https://github.com/famiglio/spellbook.git /tmp/spellbook
cp -r /tmp/spellbook/.agents/skills/spellbook-drpx .agents/skills/
rm -rf /tmp/spellbook
```

### Usage with AI Assistants

Once installed, your AI coding assistant automatically discovers and activates the skill when relevant. You can also trigger it directly with natural language instructions:

- _"Run a dry-run release check on this repository using the `spellbook-drpx` skill."_
- _"Set up `drpx` release scripts in `package.json` and a GitHub Actions workflow with npm provenance."_
- _"Release a new minor version of our workspace packages using `drpx`."_
- _"Configure `.npmrc` scoped registry resolution and verify publishing with `drpx --dry-run`."_

For full documentation and skill details, see [`.agents/README.md`](../../.agents/README.md).

---

## Contributing & Development

`drpx` lives in the [spellbook](https://github.com/famiglio/spellbook) monorepo. Read the [contributing guide](../../docs/CONTRIBUTING.md), then:

```bash
git clone https://github.com/famiglio/spellbook.git
cd spellbook
pnpm install                       # install dependencies and the Git hooks
pnpm --filter @famiglio/drpx build # build drpx to dist/
pnpm --filter @famiglio/drpx test  # run the drpx tests
pnpm lint                          # lint, type, format, and spelling checks
```

---

## License

Released under the [MIT License](LICENSE).  
Copyright (c) 2026 Davide Di Criscito.
