---
'@famiglio/commitlint-config': minor
'@famiglio/cspell-config': minor
'@famiglio/cz-config': minor
'@famiglio/eslint-plugin': minor
'@famiglio/git-config': minor
'@famiglio/ide-config': minor
'@famiglio/prettier-config': minor
'@famiglio/shared-spells': minor
'@famiglio/typescript-config': minor
---

Each package now publishes its companion agent skill in `skills/`. Run `npx skills sync -y` in a project to link the skill of the version that it installs. `npx skills add famiglio/spellbook` still works, and `npx skills update` moves an installed skill to its new path by itself.
