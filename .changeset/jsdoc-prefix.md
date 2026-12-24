---
'@famiglio/eslint-plugin': patch
---

Turn off `unicorn/single-line-block-comment-style`, which eslint-plugin-unicorn 81 adds to its recommended rules. `eslint --fix` no longer rewrites a one-line JSDoc comment, such as `/** The answer. */`, as a block without the `*` prefix.
