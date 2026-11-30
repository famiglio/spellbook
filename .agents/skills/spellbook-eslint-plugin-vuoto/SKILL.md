---
name: spellbook-eslint-plugin-vuoto
description: Report and auto-fix invisible, zero-width, non-breaking and other unusual Unicode whitespace in JavaScript and TypeScript with the ESLint plugin @famiglio/eslint-plugin-vuoto. Covers installing it, the flat config presets, the 13 vuoto/* rules, the skipComments, skipStrings, skipTemplates and skipJSXText options, per-folder overrides, and combining it with @famiglio/eslint-plugin. Use when the user works on eslint.config.* and wants ESLint to catch hidden whitespace.
---

# spellbook ESLint vuoto

This skill sets up **`@famiglio/eslint-plugin-vuoto`**, an ESLint plugin that reports problematic Unicode whitespace in JavaScript, TypeScript and JSX, and fixes it with `eslint --fix`.

ESLint only checks the files it lints. To check Markdown, YAML and other files too, use the `vuoto` CLI from the `spellbook-vuoto` skill.

## 1. Install

```sh
pnpm add -D @famiglio/eslint-plugin-vuoto eslint
```

Peer dependency: `eslint` 10.

## 2. Presets

Each preset is an array of flat config objects that registers the plugin under the `vuoto` key.

| Preset                      | Rules                     |
| --------------------------- | ------------------------- |
| `vuoto.configs.recommended` | All 13 rules, as `error`. |
| `vuoto.configs.strict`      | Same as `recommended`.    |
| `vuoto.configs.all`         | Same as `recommended`.    |
| `vuoto.configs.off`         | All 13 rules, as `off`.   |

Use `recommended`. Use `off` to turn the rules off for some files.

## 3. Recipes

### On its own

```ts
// eslint.config.ts (or eslint.config.mjs)
import { defineConfig } from 'eslint/config';
import vuoto from '@famiglio/eslint-plugin-vuoto';

export default defineConfig([vuoto.configs.recommended]);
```

### With `@famiglio/eslint-plugin`

```ts
import { defineConfig } from 'eslint/config';
import famiglio from '@famiglio/eslint-plugin';
import vuoto from '@famiglio/eslint-plugin-vuoto';

export default defineConfig([
  famiglio.configs.recommended,
  vuoto.configs.recommended,
]);
```

### Some rules only

```ts
import { defineConfig } from 'eslint/config';
import vuoto from '@famiglio/eslint-plugin-vuoto';

export default defineConfig([
  {
    plugins: { vuoto },
    rules: {
      'vuoto/byte-order-mark': 'error',
      'vuoto/zero-width': 'error',
      'vuoto/non-breaking-space': 'error',
    },
  },
]);
```

## 4. Rules

Every rule can be fixed with `eslint --fix`.

| Rule                          | Characters                                       | Fix                    |
| ----------------------------- | ------------------------------------------------ | ---------------------- |
| `vuoto/byte-order-mark`       | `U+FEFF`                                         | Removed                |
| `vuoto/zero-width`            | `U+200B`, `U+200C`, `U+200D`, `U+2060`, `U+FEFF` | Removed                |
| `vuoto/invisible-separators`  | `U+2060`, `U+FEFF`                               | Removed                |
| `vuoto/non-breaking-space`    | `U+00A0`                                         | Replaced with `" "`    |
| `vuoto/narrow-no-break-space` | `U+202F`                                         | Replaced with `" "`    |
| `vuoto/em-space`              | `U+2003`                                         | Replaced with `" "`    |
| `vuoto/en-space`              | `U+2002`                                         | Replaced with `" "`    |
| `vuoto/ideographic-space`     | `U+3000`                                         | Replaced with `" "`    |
| `vuoto/visible-misc-spaces`   | `U+2000`–`U+200A`, `U+205F`                      | Replaced with `" "`    |
| `vuoto/line-separator`        | `U+2028`                                         | Replaced with `"\n"`   |
| `vuoto/paragraph-separator`   | `U+2029`                                         | Replaced with `"\n\n"` |
| `vuoto/form-feed`             | `U+000C`                                         | Replaced with `"\n"`   |
| `vuoto/vertical-tab`          | `U+000B`                                         | Replaced with `"\n"`   |

## 5. Rule Options

Every rule takes the same options, all `false` by default:

| Option          | Skips                              |
| --------------- | ---------------------------------- |
| `skipComments`  | Comments.                          |
| `skipStrings`   | String literals.                   |
| `skipTemplates` | Template literal text.             |
| `skipJSXText`   | JSX text and JSX attribute values. |

Allow non-breaking spaces in user-facing text:

```ts
export default defineConfig([
  vuoto.configs.recommended,
  {
    rules: {
      'vuoto/non-breaking-space': [
        'error',
        { skipStrings: true, skipTemplates: true, skipJSXText: true },
      ],
    },
  },
]);
```

Prefer turning rules off for the folders that need it over loosening them everywhere:

```ts
export default defineConfig([
  vuoto.configs.recommended,
  {
    files: ['**/locales/**/*.ts'],
    rules: {
      'vuoto/non-breaking-space': 'off',
      'vuoto/ideographic-space': 'off',
    },
  },
]);
```

## 6. Commands

- Check: `pnpm exec eslint .`
- Fix: `pnpm exec eslint --fix .`

Do not fix test fixtures or snapshots that contain these characters on purpose: turn the rules off for those files instead.
