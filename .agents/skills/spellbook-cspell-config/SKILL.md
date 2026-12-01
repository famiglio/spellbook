---
name: spellbook-cspell-config
description: Configure CSpell with @famiglio/cspell-config and fix spelling problems. Covers the languages and dictionaries, adding project words, ignoring paths, checking files, and the VS Code Code Spell Checker settings. Use when the user works on .config/cspell.yaml, cspell.config.* or spelling errors in a project that uses the spellbook configs.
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

Create `.config/cspell.yaml` and an empty `.config/cspell/project-words.txt` (`sbx init cspell` creates both):

```yaml
# .config/cspell.yaml
$schema: https://raw.githubusercontent.com/streetsidesoftware/cspell/main/cspell.schema.json
version: '0.2'

import:
  - '@famiglio/cspell-config'

dictionaryDefinitions:
  - name: project-words
    path: './cspell/project-words.txt'
    addWords: true

dictionaries:
  - project-words

ignorePaths:
  - './cspell/**'
```

Add project words to `.config/cspell/project-words.txt`, one per line. To ignore more paths, add them to `ignorePaths`.

To check another language, import a bilingual configuration instead: `@famiglio/cspell-config/configs/recommended-it`, `-es`, `-fr` or `-de` (English and that language), or `configs/polyglot` (all five). The default export, `recommended`, checks English only.

## 3. What Is Included

- **Languages:** English, plus the languages of the imported configuration, with compound words allowed. The Spanish, Italian, French and German dictionaries are dependencies of the package. Case is ignored in every language.
- **Dictionaries:**
  - Languages: `en-gb` and `en_US`, plus `es-es`, `it-it`, `fr-fr` or `de-de` for the languages of the configuration.
  - General: `companies`, `softwareTerms`, `misc`.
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
  "cSpell.import": ["${workspaceFolder}/.config/cspell.yaml"]
}
```

`cSpell.import` loads the same `.config/cspell.yaml` that the `cspell` command uses, so the editor and the command line report the same words. Change the path if the configuration has another name.

## Troubleshooting

| Problem                                        | Fix                                                                        |
| ---------------------------------------------- | -------------------------------------------------------------------------- |
| A file is not checked                          | It matches an ignore pattern of the configuration, or `.gitignore`.        |
| `No files found` in a Git hook                 | Pass `--no-must-find-files`, so ignored staged files do not fail the hook. |
| VS Code reports words that the command accepts | Set `cSpell.import` to the project configuration.                          |
| Project words were lost after an override      | Spread `recommended.words` into `words` instead of replacing it.           |
