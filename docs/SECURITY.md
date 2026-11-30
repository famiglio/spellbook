# Security Policy

## Supported Versions

Security fixes are released for the latest published version of each `@famiglio` package in this repository. Update to the latest version before you report a problem, to check that it is not already fixed.

## Report a Vulnerability

**Do not report security vulnerabilities in public issues, pull requests or discussions.**

Report them privately in one of these ways:

- **GitHub (preferred):** [open a private security advisory](https://github.com/famiglio/spellbook/security/advisories/new) for this repository.
- **Email:** write to [info@dcdavidev.me](mailto:info@dcdavidev.me) with `[spellbook security]` in the subject.

Include as much of this information as you can:

- The affected package and version.
- The type of problem, for example arbitrary command execution or a dependency with a known vulnerability.
- The steps or the configuration that reproduce the problem.
- The impact: what an attacker can do, and in which conditions.
- A suggested fix, if you have one.

## What Happens Next

1. We confirm that we received your report.
2. We investigate the problem and keep you informed of the progress.
3. If the report is confirmed, we prepare a fix and publish new versions of the affected packages.
4. We publish a security advisory that describes the problem and the fixed versions. If you want, we credit you in the advisory.

Please keep the problem private until the advisory is published.

## Scope

These packages are development tools: linter, formatter, type-checker and commit configurations, and the `vuoto` whitespace checker. They run on developer machines and in CI, not in production applications. Some of them run commands on your machine; for example, the workspace discovery of `@famiglio/shared-spells` runs your package manager (`pnpm`, `yarn`, `npm`) to list the workspace packages. `vuoto --fix` rewrites the files that it checks.

Problems in scope include:

- Code in these packages that runs unexpected commands or reads or writes unexpected files.
- A dependency of these packages with a known vulnerability that affects how the packages use it.

Problems in the tools that the packages configure (ESLint, Prettier, CSpell, Commitlint, czg, TypeScript) should be reported to those projects.
