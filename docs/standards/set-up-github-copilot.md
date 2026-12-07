---
id: set-up-github-copilot
description: 'Install the Famiglio rules that GitHub Copilot follows in a project.'
labels: [documentation, famiglio]
---

# Setting up GitHub Copilot

> Install the Famiglio rules that GitHub Copilot follows in a project.

---

## Purpose

Copilot does not load the rede plugin. It reads only the files of the repository, so the rules must be there, with the instructions that tell Copilot when each one applies.

## Prerequisites

- The rede plugin is installed (see the [installation](https://github.com/famiglio/rede/blob/main/docs/installation.md)), or you have a copy of the rede repository.
- You know which rules the project follows, or you want to follow all of them.

## Dependencies

- None

---

## Choose the rules

### Correct way

Install all the rules, or the sections and rules that match the project, such as the rules that always apply and `typescript-modules` for a TypeScript library.

### Bad way

Installing rules for tools the project does not use. Copilot loads their instructions and follows policies that do not apply.

## Keep the rules in the project

### Correct way

Copy the rules to `rules/`, and link them from `.github/copilot-instructions.md` and `.github/instructions/`. The same files serve every agent that reads `AGENTS.md`.

### Bad way

Pasting the text of the rules into `.github/copilot-instructions.md`. Other agents do not read it, and the copy drifts from the rule.

## Keep the copies unchanged

### Correct way

Copy each rule and each instructions file as it is. Write the project's own rules in other files of `rules/`.

### Bad way

Editing a copied rule to match the project. The next update replaces it, and the difference is lost.

---

## Examples

```markdown
# GitHub Copilot Instructions

Follow `AGENTS.md`. The rules in `rules/` come from [rede](https://github.com/famiglio/rede) 0.3.0.

## Always apply

- [`atomic-commits`](https://github.com/famiglio/rede/blob/rede--v0.3.0/rules/atomic-commits.md): Keep Git commits atomic, stage explicit paths, exclude secrets, protect shared history, and preserve hooks.

## Apply to matching files

The files in `.github/instructions/` apply the rules that have globs to the matching files only.
```

---

## Verification

```bash
grep -oh 'rules/[a-z0-9-]*\.md' .github/copilot-instructions.md .github/instructions/*.instructions.md | sort -u | xargs ls
```

Every rule that Copilot links to is in `rules/`.

## Troubleshooting

| Problem                           | Solution                                                                         |
| --------------------------------- | -------------------------------------------------------------------------------- |
| Copilot ignores a rule with globs | Check that `applyTo` in its instructions file matches the paths, without spaces. |
| A link opens a missing rule       | Copy the rule to `rules/`, as the `set-up-github-copilot` skill shows.           |
| A rule is out of date             | Install it again. The project's own rules stay.                                  |

## Related

- [Agent rules](./create-agent-rule.md): Write rules that agents follow in every matching session.
- [AGENTS.md](./create-agents-md.md): Give every coding agent one short entry point to the project.
- [Installing the standards](./set-up-standards.md): Install the Famiglio standards that a project follows in its docs.
