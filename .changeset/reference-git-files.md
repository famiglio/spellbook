---
'@famiglio/git-config': major
---

The Git files are now only a reference: you read them, and copy by hand the parts that you want. They lose the dot in their names, such as `assets/gitconfig` and `assets/gitignore`. The exports, such as `@famiglio/git-config/gitconfig`, keep their names. If your Git configuration includes `assets/.gitconfig` from `node_modules`, it stops working without an error: follow "Move from Version 7" in the README. The `spellbook-configure-git` skill only shows and explains the files, and no longer changes your Git configuration.
