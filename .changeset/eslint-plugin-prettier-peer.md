---
'@famiglio/eslint-plugin': patch
---

Declare `prettier` (3.6 or later) as a peer dependency. Every configuration runs Prettier through `eslint-plugin-prettier`, which needs it, but the plugin did not say so, and the install command in the README left it out. A project that followed the README failed when ESLint loaded the `prettier/prettier` rule. Install it with `pnpm add -D prettier`.
