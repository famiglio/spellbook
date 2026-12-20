---
'@famiglio/shared-spells': patch
'@famiglio/prettier-config': patch
---

Stop ignoring folders named `env`, `build` and `out`. They are common names of source folders, such as `src/env/` for the settings module, and the shared ignores hid them from ESLint, CSpell and Prettier with no warning. The tools still read `.gitignore`, so list your real build outputs and virtual environments there.
