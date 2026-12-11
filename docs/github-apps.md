<!-- cspell:ignore coderabbitai -->

# GitHub apps

The GitHub apps that this repository relies on ([RB-13](./standards/repository-baseline.md)). See [development tools](./development-tools.md) for local command-line tools.

## Apps

| App                                                        | What it does                                                      | Requirement                                                                  | Configuration                                                                                          | Guide                                      |
| ---------------------------------------------------------- | ----------------------------------------------------------------- | ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ | ------------------------------------------ |
| [CodeRabbit](https://github.com/apps/coderabbitai)         | Reviews each pull request against the standards and instructions  | [PR-13](./standards/pull-requests.md), [PR-14](./standards/pull-requests.md) | [`.coderabbit.yaml`](../.coderabbit.yaml), [`.coderabbit/instructions/`](../.coderabbit/instructions/) | [CodeRabbit](./integrations/coderabbit.md) |
| [Renovate](https://github.com/apps/renovate)               | Opens weekly pull requests for dependencies and pinned actions    | [DP-9](./standards/dependencies.md)                                          | [`.github/renovate.json5`](../.github/renovate.json5)                                                  | [Renovate](./integrations/renovate.md)     |
| [Socket Security](https://github.com/apps/socket-security) | Audits dependency changes in pull requests for supply-chain risks | [DP-15](./standards/dependencies.md)                                         | None                                                                                                   | —                                          |
| [changeset-bot](https://github.com/apps/changeset-bot)     | Comments on pull requests missing a changeset                     | [RL-16](./standards/releases.md)                                             | [`.changeset/`](../.changeset/)                                                                        | [Releasing](./releasing.md)                |

## Install and check apps

A person installs or configures GitHub apps, never an agent ([AG-10](./standards/ai-agents.md)). Repository administrators can inspect apps under **Settings → GitHub Apps**, and organization owners can list installations with the GitHub CLI:

```sh
gh api orgs/famiglio/installations --paginate --jq '.installations[] | [.app_slug, .repository_selection] | @tsv'
```
