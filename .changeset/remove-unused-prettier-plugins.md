---
'@famiglio/prettier-config': major
---

Remove `embed` and `prisma` from the exported `plugins` map. No configuration used them, and the package never declared `prettier-plugin-embed` or `prettier-plugin-prisma` as a dependency or a peer. If you used `plugins.embed` or `plugins.prisma`, write the package name instead. To format Prisma schemas, use `prisma format`.
