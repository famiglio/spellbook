# CodeRabbit

[CodeRabbit](https://www.coderabbit.ai/) reviews the pull requests of this repository with AI. It runs in two places: the GitHub app reviews each pull request on GitHub, and the command-line tool (CLI) reviews your branch on your computer, before you open the pull request.

## The GitHub app

The CodeRabbit app is installed on the `famiglio` organization, so it reviews every repository in it. You do not need to set anything up. [`.coderabbit.yaml`](../../.coderabbit.yaml) configures it:

- `inheritance: true` applies the organization settings first, then the settings of this file.
- `auto_review.drafts: false` skips draft pull requests: CodeRabbit reviews a pull request when you mark it ready.

A review takes several minutes. If you merge the pull request before it ends, the **CodeRabbit** check shows "Review cancelled". This check is not required, so it does not block the merge, but you lose the review.

## Install the CLI

The CLI runs on macOS, Linux, and Windows through WSL. Install it with the official script:

```sh
curl -fsSL https://cli.coderabbit.ai/install.sh | sh
```

Or install it with npm, as a global package of your Node.js version:

```sh
npm install --global coderabbit
```

With nvm, a global package belongs to one Node.js version: install it again after you switch versions. Check the installation:

```sh
coderabbit --version
coderabbit doctor
```

The CLI also answers to `cr`. Update it with `coderabbit update`.

## Sign in

Sign in with the account that has access to the `famiglio` organization on CodeRabbit:

```sh
coderabbit auth login
```

The command opens the browser to sign in. Check the result:

```sh
coderabbit auth status
```

If your account belongs to several organizations, choose the active one with `coderabbit auth org`. Sign out with `coderabbit auth logout`.

## Review your branch

Run a review from the root of the repository, on a branch with commits:

```sh
coderabbit review --base main
```

The CLI sends the diff to CodeRabbit, so never review a change that holds a secret. Useful options:

- `--committed` or `--uncommitted` limits the review to committed or uncommitted changes.
- `--agent` prints structured findings, for a coding agent.
- `coderabbit usage` shows the reviews left in the current period. When a review would exceed them, the CLI asks for `--use-credits`, which costs money.

## Validate the configuration

After you change `.coderabbit.yaml`, check it against the schema:

```sh
coderabbit config validate .coderabbit.yaml --agent
```

The output holds `"ok": true`. Read the description of each key in the [schema](https://www.coderabbit.ai/integrations/schema.v3.json).
