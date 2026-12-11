---
'@famiglio/cspell-config': major
---

Remove the `dictionaries` export. Use `DICTIONARIES` instead, which holds the same list.

`DICTIONARIES`, `LANGUAGE_DICTIONARIES` and `words` are now `readonly string[]`. Copy them before you change them, for example `[...words, 'kubectl']`.

Add the `configs` object, which maps each configuration name, such as `recommended-it` or `polyglot`, to its configuration, and the `@famiglio/cspell-config/data` and `@famiglio/cspell-config/utils` entry points. The accepted words now spell `chakra` correctly, and no longer include `insection`.
