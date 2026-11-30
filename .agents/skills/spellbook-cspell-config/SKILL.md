---
name: spellbook-cspell-config
description: Configure CSpell with @famiglio/cspell-config and fix spelling problems. Covers the languages and dictionaries, adding project words, ignoring paths, checking files, and the VS Code Code Spell Checker settings. Use when the user works on cspell.config.* or spelling errors in a project that uses the spellbook configs.
---

# spellbook CSpell

This skill configures spell checking with **`@famiglio/cspell-config`**, which checks code and documentation in English, Spanish, Italian, French and German.

To set up the whole suite, use the `spellbook-setup` skill (`sbx init cspell`).

## 1. Install

```sh
pnpm add -D @famiglio/cspell-config cspell
```

Peer dependency: `cspell` 10.

## 2. Configuration

Create `cspell.config.mjs` in the project root:

```js
export { default } from '@famiglio/cspell-config';
```

To add project words or ignore paths, spread the configuration and keep its lists:

```js
import recommended from '@famiglio/cspell-config/configs/recommended';

export default {
  ...recommended,
  words: [...recommended.words, 'myword'],
  ignorePaths: [...(recommended.ignorePaths ?? []), 'fixtures/**'],
};
```

For many words, use a word list file instead:

```js
import recommended from '@famiglio/cspell-config/configs/recommended';

export default {
  ...recommended,
  dictionaryDefinitions: [
    { name: 'project-words', path: './project-words.txt', addWords: true },
  ],
  dictionaries: [...(recommended.dictionaries ?? []), 'project-words'],
};
```

## 3. What Is Included

- **Languages:** `en`, `es`, `it`, `fr` and `de`, with compound words allowed.
- **Dictionaries:**
  - General: `en-gb`, `en_US`, `es-es`, `it-it`, `fr-fr`, `de-de`, `companies`, `softwareTerms`, `misc`.
  - Programming: `typescript`, `node`, `php`, `go`, `python`, `powershell`, `html`, `css`, `csharp`, `latex`, `bash`, `rust`.
  - Other: `fonts`, `fileTypes`, `npm`.
- **Custom words:** a curated list of tool names and technical terms that the dictionaries miss.
- **Dotfiles:** files and folders that start with `.` are checked too.
- **Ignores:** build outputs, caches, lock files and tool folders from `@famiglio/shared-spells`, and the files that Git ignores (`useGitignore`).

## 4. Fix Spelling Problems

- Check files: `pnpm exec cspell --no-progress <files>`. The summary line says how many files were checked.
- Check the whole project: `pnpm exec cspell --no-progress .`
- Check a word before you write it: `echo '<text>' | pnpm exec cspell --no-progress --show-suggestions stdin://<target-file>`
- Find where a word comes from: `pnpm exec cspell trace --only-found <word>`

For each unknown word:

1. **A real misspelling:** fix it.
2. **Project vocabulary** (a product name, an identifier used in many files): add it to the project words (section 2).
3. **A one-off word in one file:** add a comment in that file, for example `<!-- cspell:ignore myword -->` in Markdown or `// cspell:ignore myword` in code.

Do not add words to the dictionary only to make the check pass, and do not change the spelling in test fixtures or snapshots.

## 5. VS Code

Recommend `streetsidesoftware.code-spell-checker` in `.vscode/extensions.json`, and add to `.vscode/settings.json`:

<!-- prettier-ignore -->
```jsonc
{
  // CSpell
  "cSpell.enabled": true,
  "cSpell.import": ["${workspaceFolder}/cspell.config.mjs"]
}
```

`cSpell.import` loads the same `cspell.config.mjs` that the `cspell` command uses, so the editor and the command line report the same words. Change the path if the configuration has another name.

## Troubleshooting

| Problem                                        | Fix                                                                        |
| ---------------------------------------------- | -------------------------------------------------------------------------- |
| A file is not checked                          | It matches an ignore pattern of the configuration, or `.gitignore`.        |
| `No files found` in a Git hook                 | Pass `--no-must-find-files`, so ignored staged files do not fail the hook. |
| VS Code reports words that the command accepts | Set `cSpell.import` to the project configuration.                          |
| Project words were lost after an override      | Spread `recommended.words` into `words` instead of replacing it.           |
