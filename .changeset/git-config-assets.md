---
'@famiglio/git-config': major
---

The Git files move to `assets/`, so that Git does not apply them to the folder of the package. The exports, such as `@famiglio/git-config/gitconfig`, keep their names, but the paths in `node_modules` change, and Git skips a missing `include.path` without an error. Include `../node_modules/@famiglio/git-config/assets/.gitconfig`, change the scripts that copy a file of the package, and follow "Move from version 6" in the README.
