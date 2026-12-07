<!-- BEGIN:turborepo-agent-rules -->

# This is NOT the Turborepo you know

Turborepo configuration, task behavior, and CLI commands can vary between installed versions and may differ from your training data. Resolve the `turbo` package from this file's directory or relevant workspace; in monorepos, it may not be visible from the repository root. For example, run `node -p "require.resolve('turbo/package.json')"` from a workspace that depends on `turbo`.

Read `docs/README.md` inside that installed package first, then read the relevant pages from its `docs/` directory before changing Turborepo configuration or commands. Heed deprecation notices. These bundled docs match the installed package version and are available without network access.

This block is written and re-added by `turbo` before repository-scoped commands when an AI agent is detected. In the Turborepo source repository, its template is defined in `crates/turborepo-cli/src/cli/agent_guidance.rs`. Removing the managed block while updates are enabled means a later qualifying invocation will add it again. Set `"agentGuidance": true` in the root `turbo.json` or `turbo.jsonc` to opt in; this does not remove an existing block. Keep the block committed with your work to avoid an uncommitted change on the next agent invocation.
<!-- END:turborepo-agent-rules -->

## Rules

Read the whole rule before you apply it. The rules come from [rede](https://github.com/famiglio/rede) 0.3.0.

- [`rules/accessibility.md`](rules/accessibility.md): Build interfaces that meet WCAG 2.2 AA - native elements, keyboard access, visible focus, accessible names, contrast, reduced motion, and target sizes.
- [`rules/api-errors.md`](rules/api-errors.md): Return every HTTP API error as RFC 9457 Problem Details with an accurate status code, and never expose internal details.
- [`rules/architecture-decisions.md`](rules/architecture-decisions.md): Record hard-to-reverse architecture decisions as numbered MADR files in docs/adr/, and never rewrite an accepted one.
- [`rules/atomic-commits.md`](rules/atomic-commits.md): Keep Git commits atomic, stage explicit paths, exclude secrets, protect shared history, and preserve hooks.
- [`rules/commit-messages.md`](rules/commit-messages.md): Write commit messages in the Conventional Commits format, following the repository's Commitlint and czg configuration.
- [`rules/file-names.md`](rules/file-names.md): Name new files and folders in lowercase kebab-case with lowercase extensions, keep the standard uppercase names, and rename case-only changes in two steps.
- [`rules/github-actions-security.md`](rules/github-actions-security.md): Harden GitHub Actions workflows - least-privilege permissions, actions pinned to commit SHAs, no persisted credentials, no untrusted input in scripts, and no pull request code under pull_request_target.
- [`rules/input-validation.md`](rules/input-validation.md): Validate untrusted data where it enters the system with strict schemas, limit its size, and block path traversal, injection, and forged webhooks.
- [`rules/issue-workflow.md`](rules/issue-workflow.md): Plan each request as atomic GitHub issues, and close all of them before planning the next request, so any agent or person can resume interrupted work.
- [`rules/jsdoc.md`](rules/jsdoc.md): Document TypeScript modules and public exports with short JSDoc that does not repeat the types.
- [`rules/jsr.md`](rules/jsr.md): Keep TypeScript packages publishable on JSR - explicit types on public exports, no global augmentation, pure ESM, and portable file names.
- [`rules/logging.md`](rules/logging.md): Write service logs as one-line JSON with a time, a level, a static message, the service, and a trace ID, and redact secrets and personal data.
- [`rules/pull-requests.md`](rules/pull-requests.md): Keep pull requests focused and self-reviewed, report checks truthfully, and review with Conventional Comments that say what blocks the merge.
- [`rules/quality-checks.md`](rules/quality-checks.md): Run the project's fixers after editing, and pass its read-only checks before committing or marking a pull request ready.
- [`rules/repository-baseline.md`](rules/repository-baseline.md): Keep the repository easy to clone, set up, and understand - baseline files, pinned runtimes, a tidy root, and no committed build output.
- [`rules/runtime-configuration.md`](rules/runtime-configuration.md): Keep settings that change between environments outside the code, read and validate them in one module at startup, and never give secrets a default.
- [`rules/script-names.md`](rules/script-names.md): Name package.json scripts action:target:modifier, ending in check or fix, keep them sorted, and name files under scripts/ in kebab-case.
- [`rules/secrets.md`](rules/secrets.md): Keep secrets out of Git, logs, and browser bundles, keep .env.example up to date, and rotate any secret that leaked.
- [`rules/supply-chain.md`](rules/supply-chain.md): Protect dependencies and releases - committed lock files, frozen installs, approved build scripts, a release delay, audits, few dependencies, and provenance.
- [`rules/typescript-errors.md`](rules/typescript-errors.md): Handle TypeScript errors explicitly - throw Error objects, narrow unknown catch values, keep the cause, and never swallow errors.
- [`rules/typescript-modules.md`](rules/typescript-modules.md): Write TypeScript as ES modules that match the project's compiler options - .js extensions in relative imports, node: built-ins, import type, and explicit types on exports.
- [`rules/versioning.md`](rules/versioning.md): Choose SemVer release levels, tag releases safely, and write changelogs for the people who use the package.
- [`rules/workflow-names.md`](rules/workflow-names.md): Name each GitHub Actions workflow file after what it does, in kebab-case, starting with a verb.

## Spelling

- Check changed files: `npx cspell --no-progress <files>`. The summary line says how many files were checked and skipped.
- Check a new identifier or text before writing it: `echo '<text>' | npx cspell --no-progress --show-suggestions stdin://<target-file>`
- Explain a word: `npx cspell trace --only-found <word>`
- Fix real misspellings. Add project vocabulary to the custom dictionary in the CSpell config (the one with `addWords: true`). For one-off words, use a `cspell:ignore` comment in that file.
- Do not correct spelling in test fixtures or snapshots, and do not add words to a dictionary just to make a check pass.
