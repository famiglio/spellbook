# Documentation

The documentation of `@famiglio/spellbook` for people and coding agents working in this repository. See the [root README](../README.md) for package overviews and [CONTRIBUTING.md](../CONTRIBUTING.md) for the contributor workflow.

## Guides

- [Architecture](./architecture.md): monorepo layout, package dependency graph, dual TypeScript setup, and build/test pipeline.
- [Development tools](./development-tools.md): required local tools, optional CLIs, and `package.json` scripts.
- [GitHub apps](./github-apps.md): the GitHub apps configured for this repository ([RB-13](./standards/repository-baseline.md)).
- [Releasing](./releasing.md): Changesets fixed versioning, tarball previews, and publishing with `drpx`.

## Integrations

- [CodeRabbit](./integrations/coderabbit.md): v3 PR review configuration, CLI setup, and `pnpm review` scripts.
- [Renovate](./integrations/renovate.md): weekly dependency update rules, validation, and local previews.

## Standards

- [Famiglio standards](./standards/README.md): the 28 adopted standards copied unchanged from `@famiglio/rede` ([AG-7](./standards/ai-agents.md)), including script and file naming ([`naming.md`](./standards/naming.md)). Never edit copied standards directly; record departures in `<id>.local.md` or an ADR ([AG-8](./standards/ai-agents.md)).

## Decision records

Hard-to-reverse architectural decisions belong in `docs/adr/` as numbered ADRs (`NNNN-short-title.md`) ([DOC-6](./standards/documentation.md), [DOC-7](./standards/documentation.md)). Accepted ADRs are never rewritten; supersede them with a new ADR ([DOC-8](./standards/documentation.md)).
