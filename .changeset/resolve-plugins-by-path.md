---
'@famiglio/prettier-config': minor
'@famiglio/commitlint-config': minor
---

Load the Prettier plugins and the Commitlint preset with every package manager, with no extra setup.

- `@famiglio/prettier-config` lists each plugin by its absolute path, resolved from the package, so Prettier finds them with pnpm and Yarn Plug'n'Play too. Remove the `publicHoistPattern` lines that you added for these plugins. An optional plugin, such as `prettier-plugin-tailwindcss`, is resolved when your project installs it, and `mergeConfigs` still puts it last.
- `@famiglio/commitlint-config` extends `@commitlint/config-conventional` by its absolute path, so you no longer need to install it yourself.
