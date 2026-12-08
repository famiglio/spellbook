# Security Policy

This policy applies to this repository and takes precedence over the [Famiglio organization policy](https://github.com/famiglio/.github/blob/main/SECURITY.md).

## Supported versions

We fix security issues on the `main` branch and in the latest release of each `@famiglio` package in this repository. Older releases do not get security updates, so upgrade to the latest release to receive fixes.

## Report a vulnerability

**Do not open a public issue, discussion, or pull request for a security vulnerability.**

Report it privately in one of these ways:

1. **GitHub private vulnerability reporting (preferred).** Open the [**Security** tab](https://github.com/famiglio/spellbook/security) of this repository and select **Report a vulnerability**.
2. **Email.** Write to <info@dcdavidev.me> with the subject `[SECURITY] spellbook: <short summary>`.

Include as much of the following as you can:

- The affected package and version, or the file and commit
- The type of issue, for example arbitrary command execution or a dependency with a known vulnerability
- Steps to reproduce it, or the configuration that shows it
- The impact: what an attacker could do with it, and in which conditions
- Any fix or mitigation you suggest

## What happens next

- We acknowledge your report within **3 business days**.
- We confirm or reject the issue and share our assessment within **10 business days**.
- We keep you updated while we work on a fix, and agree on a disclosure date with you.
- We publish new versions of the affected packages and a GitHub security advisory. We credit you in the advisory unless you ask us not to.

Please give us a reasonable time to release a fix before you disclose the issue publicly.

## Scope

These packages are development tools: linter, formatter, type-checker, editor, and commit configurations. They run on developer machines and in CI, not in production applications. Some of them run commands on your machine; for example, the workspace discovery of `@famiglio/shared-spells` runs your package manager (`pnpm`, `yarn`, `npm`) to list the workspace packages.

In scope:

- Code in these packages that runs unexpected commands, or reads or writes unexpected files
- A dependency of these packages with a known vulnerability that affects how the packages use it
- The configuration and the GitHub Actions workflows in this repository

Out of scope:

- Problems in the tools that the packages configure (ESLint, Prettier, CSpell, Commitlint, czg, TypeScript). Report those to their projects.
- Vulnerabilities in third-party dependencies that already have a public advisory. Report those upstream; we update dependencies regularly.
- Issues that need a compromised machine or a malicious local configuration to exploit

## Leaked secrets

If you find a secret in this repository or its history, report it the same way. We revoke and rotate it first, then remove it.
