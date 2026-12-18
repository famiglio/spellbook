---
'@famiglio/commitlint-config': minor
'@famiglio/cz-config': minor
'@famiglio/ide-config': minor
---

Raise the commit message header length limit from 72 to 100 characters across Commitlint (`header-max-length: 100`), czg (`maxHeaderLength: 99`, leaving 1 character for `!`), and VS Code (`git.inputValidationSubjectLength: 100`).
