# Security policy

This policy applies to this repository and takes precedence over the [Famiglio organization policy](https://github.com/famiglio/.github/blob/main/SECURITY.md).

## Report a vulnerability

**Do not open a public issue, pull request, or discussion for a vulnerability.** Report it privately in one of these ways:

1. **On GitHub (preferred):** [report a vulnerability](https://github.com/famiglio/spellbook/security/advisories/new).
2. **By email:** write to <info@dcdavidev.me> with the subject `[SECURITY] spellbook:` and a short summary.

Include what you can of:

- the affected package, skill, script, or workflow, and the version or commit
- the steps to reproduce the problem, or the smallest configuration that shows it
- what an attacker could do with it, and under which conditions
- a fix or mitigation, if you have one to suggest

Remove real passwords, tokens, and personal data from your examples.

## What happens next

- We acknowledge your report within **3 business days**.
- We confirm or reject the issue and share our assessment within **10 business days**.
- We keep you updated while we work on a fix, and agree on a disclosure date with you.
- We publish new versions of the affected packages and a GitHub security advisory. It credits you, unless you ask us not to.

Please give us a reasonable time to release the fix before you disclose the problem publicly.

## Supported versions

Only the `main` branch and the latest release of each `@famiglio/*` package receive security fixes. Older releases do not receive updates; upgrade to the latest release to get fixes.

## Scope

Spellbook packages developer tools (linting, formatting, spell checking, TypeScript, editor, Git, and commit configurations) and companion agent skills. They run on developer computers and in CI, not in production applications. Some utilities run local commands—for example, workspace discovery in `@famiglio/shared-spells` runs your package manager (`pnpm`, `yarn`, or `npm`) to list workspace packages.

In scope:

- code in a package, skill, or script that runs unexpected commands, or reads or writes unexpected files
- a skill whose instructions cause an agent to leak secrets or run unrequested commands
- a dependency with a known vulnerability that affects how these packages use it
- a GitHub Actions workflow or repository configuration that exposes a token or runs untrusted code
- a secret committed to this repository or its Git history

Out of scope:

- problems in the upstream tools that these packages configure (ESLint, Prettier, CSpell, Commitlint, `czg`, TypeScript): report those to their projects
- vulnerabilities in third-party dependencies that already have a public advisory and do not require a spellbook-specific fix: report those upstream
- issues that require a compromised machine or a malicious local configuration to exploit

## Leaked secrets

If you find a secret in this repository or its history, report it the same way. We revoke and rotate it first, then remove it.
