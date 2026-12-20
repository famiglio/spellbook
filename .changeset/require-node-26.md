---
'@famiglio/commitlint-config': major
'@famiglio/cspell-config': major
'@famiglio/cz-config': major
'@famiglio/eslint-plugin': major
'@famiglio/git-config': major
'@famiglio/ide-config': major
'@famiglio/prettier-config': major
'@famiglio/shared-spells': major
'@famiglio/typescript-config': major
---

Require Node.js 26 or later. Every package now declares `engines.node: ">=26"`, so the package manager warns on an older Node.js at install time, instead of the configurations failing later when a tool loads them. Upgrade Node.js to 26 before you update.
