---
'@famiglio/eslint-plugin': major
---

Require a file overview in every JavaScript and TypeScript module. The `jsdoc/require-file-overview` rule reports a module that does not start with one JSDoc block with an `@file` tag.

To upgrade, add a header at the top of each module:

```js
/**
 * @file What this module does.
 */
```

The Markdown configuration also accepts GitHub alerts, such as `> [!WARNING]`, instead of reporting them as missing label references.
