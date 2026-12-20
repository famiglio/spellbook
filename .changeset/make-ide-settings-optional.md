---
'@famiglio/ide-config': minor
---

Comment out the optional parts of the VS Code templates, so that each project turns on only what it uses: the CSpell, Rust, Python, and Go settings, and the Vitest extension. Recommend `jimeh.executable-on-save` and `rpinski.shebang-snippets`, and offer the Claude Code, Google Antigravity, and Aikido extensions, commented out.

To keep the old behavior after you copy the files again, remove the `//` in front of those settings and extensions.
