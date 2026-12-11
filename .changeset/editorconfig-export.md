---
'@famiglio/editorconfig': major
---

Remove the `@famiglio/editorconfig/.editorconfig` export. Import `@famiglio/editorconfig/editorconfig` instead, which resolves to the same file.

Go files now use hard tabs, as gofmt requires, and the Makefile rule also matches `GNUmakefile`, `makefile` and `*.mk` files.
