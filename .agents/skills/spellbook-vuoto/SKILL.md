---
name: spellbook-vuoto
description: Find and fix invisible, zero-width, non-breaking and other unusual Unicode whitespace with the @famiglio/vuoto CLI and its TypeScript API. Covers the vuoto command and its flags, the config file (.config/vuoto.*, package.json, .vuotorc, --config), the ignore and useGitIgnore options, CI and Git hook recipes, and normalize, findWhitespaceIssues and runNormalize. Use when the user wants to scan or clean files for hidden whitespace, debug a parser or diff broken by invisible characters, or add a whitespace check to CI or a pre-commit hook.
---

# spellbook vuoto

This skill finds and fixes problematic Unicode whitespace with **`@famiglio/vuoto`**, a CLI and TypeScript library. It works on every text file: code, Markdown, JSON, YAML, configuration files.

To lint JavaScript and TypeScript in the editor as well, use the `spellbook-eslint-plugin-vuoto` skill.

## 1. Install

```sh
pnpm add -D @famiglio/vuoto
```

Run it once without installing: `npx @famiglio/vuoto`. The installed command is `vuoto`.

## 2. Commands

`vuoto` checks files by default and changes nothing. With no patterns, it checks the current folder.

| Goal                                   | Command                                                     |
| -------------------------------------- | ----------------------------------------------------------- |
| Check the repository                   | `pnpm exec vuoto`                                           |
| Show the line and column of each issue | `pnpm exec vuoto --verbose`                                 |
| Fix every file in place                | `pnpm exec vuoto --fix`                                     |
| Check some globs or folders            | `pnpm exec vuoto "src/**/*.ts" "docs/**/*.md"`              |
| Fix, but skip some files               | `pnpm exec vuoto "src/**" --fix --exclude "**/fixtures/**"` |
| Check quietly (exit code 1 on issues)  | `pnpm exec vuoto --silent`                                  |
| Scan files that `.gitignore` excludes  | `pnpm exec vuoto "dist/**/*.js" --no-use-gitignore`         |
| Use a config file in another place     | `pnpm exec vuoto --config configs/vuoto.json`               |
| Create `.config/vuoto.yml`             | `pnpm exec vuoto init`                                      |
| Overwrite `.config/vuoto.yml`          | `pnpm exec vuoto init --force`                              |

Flags: `--fix`, `-c, --check` (the default), `--exclude <globs...>`, `--config <path>`, `--use-gitignore`, `--no-use-gitignore` (alias `--no-gitignore`), `--verbose`, `--silent`, `-v, --version`, `-h, --help`.

Run `vuoto` without `--fix` first and show the user what it found. `--fix` rewrites files in place.

## 3. What It Fixes

| Characters                                                  | Code points                           | Fix                    |
| ----------------------------------------------------------- | ------------------------------------- | ---------------------- |
| Zero-width space, non-joiner and joiner; word joiner        | `U+200B`–`U+200D`, `U+2060`           | Removed                |
| Byte order mark (zero-width no-break space)                 | `U+FEFF`                              | Removed                |
| Non-breaking and narrow no-break space                      | `U+00A0`, `U+202F`                    | Replaced with `" "`    |
| En, em, thin, hair and other wide spaces; ideographic space | `U+2000`–`U+200A`, `U+205F`, `U+3000` | Replaced with `" "`    |
| Line separator, form feed, vertical tab                     | `U+2028`, `U+000C`, `U+000B`          | Replaced with `"\n"`   |
| Paragraph separator                                         | `U+2029`                              | Replaced with `"\n\n"` |

## 4. Configuration

vuoto looks in the current folder and uses the first config it finds:

1. `.config/vuoto.{json,jsonc,yaml,yml,js,cjs,mjs,toml}`: the default place, where `vuoto init` writes.
2. The cosmiconfig default places: a `"vuoto"` key in `package.json`, `.vuotorc`, `.vuotorc.*`, `.config/vuotorc*` and `vuoto.config.{js,ts,cjs,mjs}`.
3. `vuoto.config.{json,jsonc,yaml,yml,toml}`.

`--config <path>` loads that file instead of searching.

| Option         | Type       | Default | Description                                                                         |
| -------------- | ---------- | ------- | ----------------------------------------------------------------------------------- |
| `ignore`       | `string[]` | `[]`    | Globs to skip, on top of the built-in ignores and `.gitignore`.                     |
| `useGitIgnore` | `boolean`  | `true`  | Read the root `.gitignore`. `--use-gitignore` and `--no-use-gitignore` override it. |

```yaml
# yaml-language-server: $schema=../node_modules/@famiglio/vuoto/schemas/vuoto.schema.json
ignore:
  - dist/**
  - build/**
  - '*.min.js'
useGitIgnore: true
```

New configs go in `.config/vuoto.yml` (`pnpm exec vuoto init`). Keep an existing config where it is, and edit it there.

Write `.gitignore` entries that vuoto should follow as globs, such as `dist/**`: a bare folder entry such as `dist/` is not applied.

Ignore test fixtures and snapshots that contain these characters on purpose; do not "fix" them.

## 5. TypeScript API

```ts
import {
  findWhitespaceIssues,
  hasWhitespaceIssues,
  normalize,
  runNormalize,
} from '@famiglio/vuoto';

hasWhitespaceIssues('a​b'); // true

findWhitespaceIssues('a​b');
// [{ char: '​', codePoint: 'U+200B', name: 'ZERO WIDTH SPACE', index: 1, line: 1, column: 2 }]

normalize('Hello​ World'); // 'Hello World'
normalize(text, { nonBreakingSpace: false }); // keep non-breaking spaces

const result = await runNormalize({
  patterns: ['src/**/*.ts', 'docs/**/*.md'],
  fix: true,
  silent: true,
});
// result.totalFiles, result.fixedCount, result.issuesCount, result.files
```

`initConfig(cwd, { force })` creates `.config/vuoto.yml`. `runNormalize` also takes `config` (a config path) and `gitignore` (overrides `useGitIgnore`). The character patterns and names are exported from `@famiglio/vuoto/consts`.

## 6. CI and Git Hooks

`package.json` scripts:

```json
{
  "scripts": {
    "lint:whitespace": "vuoto --silent",
    "lint:whitespace:fix": "vuoto --fix"
  }
}
```

GitHub Actions step, after installing the dependencies:

```yaml
- run: pnpm exec vuoto --silent
```

Lefthook pre-commit command, which fixes only the staged files:

```yaml
pre-commit:
  commands:
    vuoto:
      glob: '*.{js,ts,jsx,tsx,json,md,yml,yaml}'
      run: pnpm exec vuoto --fix {staged_files}
      stage_fixed: true
```

## 7. Troubleshooting

- **Minified files report issues:** add `*.min.js` and the build folders to `ignore`.
- **A non-breaking space is needed in displayed text:** write it as ` ` in code or `&nbsp;` in HTML instead of the raw character.
- **A file in `.gitignore` is not checked:** pass `--no-use-gitignore`, or set `"useGitIgnore": false`.
- **The wrong config is used:** `.config/vuoto.*` wins over every other place. Pass `--config <path>` to choose one.
