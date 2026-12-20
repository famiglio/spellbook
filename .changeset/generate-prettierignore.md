---
'@famiglio/prettier-config': minor
---

Stop ignoring `AGENTS.md`, `CLAUDE.md`, and `GEMINI.md` in `prettierIgnore` and `prettierIgnoreFile`, so that Prettier formats them, as the shipped `assets/.prettierignore` already does. That file is now generated from the same patterns, and `prettierIgnoreFile` has a comment above each group.

To keep ignoring these files, add their names to your `.prettierignore`.
