---
id: scripts
name: Scripts Reviews
paths:
  - 'scripts/**'
---

Scripts in `scripts/` automate repository operations. They run with elevated permissions in CI and locally.

## Rules

- **No secrets**: Never hardcode tokens, keys, or passwords. Use environment variables or GitHub secrets.
- **Idempotency**: Scripts must be safe to run multiple times. Use `fs.existsSync` checks before writing.
- **Exit codes**: Exit with `0` on success, non-zero on failure. Use `process.exitCode = 1` instead of `process.exit(1)`.
- **Logging**: Use `console.log` for info, `console.error` for errors. Structured JSON is preferred for machine parsing.
- **Permissions**: `apply-repository-settings.ts` modifies branch protection, rulesets, and GitHub settings. It requires `admin:repo_hook` and `repo` scopes.

## Specific Scripts

### `apply-repository-settings.ts`

- Applies branch protection rulesets, repository settings, and GitHub Actions permissions.
- Runs in `pnpm apply:settings:repository`.
- **High risk**: Changes affect all contributors and CI. Review every line.

### `apply-release-environments.ts`

- Creates the `npm` and `release` environments of the release workflow: the required reviewer and the default-branch deployment policy.
- Runs in `pnpm apply:settings:environments`.
- **High risk**: The `npm` environment gates every publish. It never reads or writes the GitHub App's private key.

### `review-workspace.ts`

- Runs CodeRabbit review on the entire workspace.
- Used by `pnpm review:workspace`.
- Lower risk: Read-only operation.
