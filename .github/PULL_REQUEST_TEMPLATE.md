<!-- The title is the squash commit on main: use Conventional Commits, such as "feat(@famiglio/eslint-plugin): ✨ add a rule". -->

Plan: #

Closes #

## Why

<!-- The problem this solves, or the standard it applies. -->

## Changes

<!-- What changed, and anything a reviewer should look at first. -->

## Checks

<!-- The checks you ran and their results. Name the checks you did not run, and why. Never write that a check passed if it did not run. -->

- [ ] `pnpm build`
- [ ] `pnpm lint+fmt:check`
- [ ] `pnpm lint:spelling`
- [ ] `pnpm lint:types`
- [ ] `pnpm test`

## Before review

- [ ] I read the whole diff against `main`, and removed debug output and temporary files.
- [ ] The pull request delivers one plan, or one part of it, in about 400 changed lines or fewer.
- [ ] I added a changeset (`pnpm note:change`) if any published package changed for users, and updated its README and companion skill when behavior changed.
