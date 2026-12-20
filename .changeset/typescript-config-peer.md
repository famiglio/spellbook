---
'@famiglio/typescript-config': patch
---

Declare the real minimum TypeScript version: 5.8. Every preset extends `base.json`, which turns on `erasableSyntaxOnly`, an option of TypeScript 5.8, so on 5.5 to 5.7 `tsc` stopped with an unknown compiler option, while the README said 5.5. `typescript` is now an optional peer (`>=5.8.0`), so the package manager warns about an older version, and a project on `@typescript/native` alone gets no warning.
