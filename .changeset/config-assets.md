---
'@famiglio/commitlint-config': minor
'@famiglio/cspell-config': minor
'@famiglio/cz-config': minor
'@famiglio/eslint-plugin': minor
'@famiglio/prettier-config': minor
'@famiglio/typescript-config': minor
---

Publish the config file of each tool, such as `eslint.config.mjs` or `tsconfig.json`, in the `assets/` folder of its package. The companion skill now copies the file from `node_modules`, so a project always gets the one of the version that it installs.
