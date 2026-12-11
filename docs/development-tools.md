# Development tools

The tools to install on your machine to work on Spellbook. See [CONTRIBUTING.md](../CONTRIBUTING.md) for repository setup and workflow steps.

Packages installed by `pnpm install` (ESLint, Prettier, CSpell, Commitlint, `czg`, Lefthook, Turborepo, TypeScript, Vitest) live in [`package.json`](../package.json) and [`pnpm-workspace.yaml`](../pnpm-workspace.yaml).

## Required tools

Without these tools you cannot install dependencies, run checks, or follow the GitHub issue workflow:

| Tool                                         | Pinned version                                                                                                 | Used for                                                                                 |
| -------------------------------------------- | -------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| [Git](https://git-scm.com/)                  | Any recent version                                                                                             | Version control and Lefthook Git hooks                                                   |
| [GitHub CLI (`gh`)](https://cli.github.com/) | Any recent version                                                                                             | Issues, pull requests, and repository inspection ([IW-1](./standards/issue-workflow.md)) |
| [Node.js](https://nodejs.org/)               | [`.nvmrc`](../.nvmrc) (`26`) and `engines` (`>=26`) ([RB-4](./standards/repository-baseline.md))               | Running builds, tests, scripts, and tooling                                              |
| [pnpm](https://pnpm.io/)                     | `packageManager` in [`package.json`](../package.json) (`12.29.0`) ([RB-4](./standards/repository-baseline.md)) | Installing workspace dependencies and running scripts                                    |

Verify your local setup:

```sh
node --version
pnpm --version
gh auth status
```

## Optional CLI tools

CI or reviewers run equivalent checks remotely; installing these tools lets you verify changes locally before pushing:

| Tool                                                   | Used for                                                                               | Scripts in [`package.json`](../package.json) | Guide                                      |
| ------------------------------------------------------ | -------------------------------------------------------------------------------------- | -------------------------------------------- | ------------------------------------------ |
| [CodeRabbit CLI](https://docs.coderabbit.ai/cli)       | Local AI code reviews before marking a PR ready ([PR-9](./standards/pull-requests.md)) | `pnpm review`, `pnpm review:*`               | [CodeRabbit](./integrations/coderabbit.md) |
| [Socket CLI](https://socket.dev/features/cli)          | Supply-chain dependency scan ([DP-15](./standards/dependencies.md))                    | `pnpm audit:supply-chain`                    | —                                          |
| [Renovate CLI](https://www.npmjs.com/package/renovate) | Validating `.github/renovate.json5` and previewing updates                             | `pnpm preview:updates:dependencies`          | [Renovate](./integrations/renovate.md)     |

## Repository scripts

Every script in [`package.json`](../package.json) follows the [naming standard](./standards/naming.md):

| Command                            | What it does                                                                                                                                                                              |
| ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm build`                       | Compiles workspace packages into `dist/` via Turborepo                                                                                                                                    |
| `pnpm lint:check`                  | Runs `lint:code`, `lint:types`, and `lint:spelling`                                                                                                                                       |
| `pnpm lint:code`                   | Runs ESLint on every file                                                                                                                                                                 |
| `pnpm lint:fix`                    | Runs ESLint with `--fix`                                                                                                                                                                  |
| `pnpm fmt:check`                   | Checks formatting with Prettier                                                                                                                                                           |
| `pnpm fmt:fix`                     | Formats files with Prettier                                                                                                                                                               |
| `pnpm lint+fmt:check`              | Runs `pnpm lint:check` then `pnpm fmt:check`                                                                                                                                              |
| `pnpm lint+fmt:fix`                | Runs `pnpm lint:fix` then `pnpm fmt:fix`                                                                                                                                                  |
| `pnpm test`                        | Runs Vitest across all packages                                                                                                                                                           |
| `pnpm test:coverage`               | Runs Vitest with V8 coverage ([TT-8](./standards/testing.md))                                                                                                                             |
| `pnpm audit:dependencies`          | Runs `pnpm audit --audit-level=high` ([DP-8](./standards/dependencies.md))                                                                                                                |
| `pnpm validate:config:lefthook`    | Validates `.config/lefthook.yml`                                                                                                                                                          |
| `pnpm preview:packs`               | Previews `npm pack --dry-run` contents for each package ([RL-10](./standards/releases.md))                                                                                                |
| `pnpm commit`                      | Starts the interactive `czg` commit prompt ([CM-1](./standards/commit-messages.md))                                                                                                       |
| `pnpm apply:settings:repository`   | Applies GitHub repository settings and [`.github/rulesets/protect-default-branch.json`](../.github/rulesets/protect-default-branch.json) (person only, [AG-10](./standards/ai-agents.md)) |
| `pnpm apply:settings:environments` | Creates the `npm` and `release` environments of the release workflow (person only, [AG-10](./standards/ai-agents.md))                                                                     |
| `pnpm release:version`             | Runs `changeset version` and formats the changed files; the release workflow runs it ([RL-5](./standards/releases.md))                                                                    |
