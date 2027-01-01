---
'@famiglio/git-config': patch
---

Make the `spellbook-configure-git` skill safer. It no longer deletes a `.gitconfig` without asking, asks before it adds the `prepare` script, and gives you the commands of the global setup instead of running them.
