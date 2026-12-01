# @famiglio/cspell-config

<!-- cspell:ignore myword -->

Shareable CSpell configurations for spell-checking code and documentation in English alone, in English and one other language, or in English, Spanish, Italian, French and German together.

## Install

```sh
pnpm add -D @famiglio/cspell-config cspell
```

Peer dependency: `cspell` 10.

## Usage

Create `.config/cspell.yaml` and an empty `.config/cspell/project-words.txt`. `sbx init cspell` creates both:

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

The project dictionary collects the words of your project: add one word per line, or let the editor add them. CSpell also finds `.config/cspell.yaml` on its own, so the command line and the editor need no extra options.

To check other languages, import another configuration instead of the default one:

| Configuration    | Languages                                 | Import                                           |
| ---------------- | ----------------------------------------- | ------------------------------------------------ |
| `recommended`    | English                                   | `@famiglio/cspell-config` (default export)       |
| `recommended-it` | English, Italian                          | `@famiglio/cspell-config/configs/recommended-it` |
| `recommended-es` | English, Spanish                          | `@famiglio/cspell-config/configs/recommended-es` |
| `recommended-fr` | English, French                           | `@famiglio/cspell-config/configs/recommended-fr` |
| `recommended-de` | English, German                           | `@famiglio/cspell-config/configs/recommended-de` |
| `polyglot`       | English, Spanish, Italian, French, German | `@famiglio/cspell-config/configs/polyglot`       |

```yaml
import:
  - '@famiglio/cspell-config/configs/recommended-it'
```

A bilingual configuration reports words of the languages it does not check, so it finds more mistakes than `polyglot`. Use `polyglot` when your project mixes several languages.

Then check the project:

```sh
pnpm exec cspell --no-progress .
```

## VS Code

Install the [Code Spell Checker](https://marketplace.visualstudio.com/items?itemName=streetsidesoftware.code-spell-checker) extension (`streetsidesoftware.code-spell-checker`). To recommend it to everyone who opens the project, add it to `.vscode/extensions.json`:

```json
{
  "recommendations": ["streetsidesoftware.code-spell-checker"]
}
```

Then add these settings to `.vscode/settings.json`:

<!-- prettier-ignore -->
```jsonc
{
  // CSpell
  "cSpell.enabled": true,
  "cSpell.import": ["${workspaceFolder}/.config/cspell.yaml"]
}
```

`cSpell.import` loads the same `.config/cspell.yaml` that the `cspell` command uses, so the editor and the command line report the same words. Unknown words are underlined as you type.

## What's included

- **Languages:** English plus the languages of the configuration, with compound words allowed. CSpell ships only the English dictionaries; the Spanish, Italian, French and German ones are dependencies of this package, so you do not install them yourself. Case is ignored in every language, although the Spanish, French and German dictionaries turn it on, so that lowercase names in code are accepted.
- **Dictionaries:**
  - Languages: `en-gb` and `en_US`, plus `es-es`, `it-it`, `fr-fr` or `de-de` for the languages of the configuration.
  - General: `companies`, `softwareTerms`, `misc`.
  - Programming: `typescript`, `node`, `php`, `go`, `python`, `powershell`, `html`, `css`, `csharp`, `latex`, `bash`, `rust`.
  - Other: `fonts`, `fileTypes`, `npm`.
- **Custom words:** a curated list of tool names and technical terms that the dictionaries miss.
- **Dotfiles:** files and folders that start with `.` are checked too.
- **Ignores:** build outputs, caches, lock files and tool folders from [`@famiglio/shared-spells`](https://github.com/famiglio/spellbook/tree/main/packages/shared-spells) are skipped, and so are the files that Git ignores (`useGitignore`).

## License

This project is open-source software licensed under the [MIT License](https://github.com/famiglio/spellbook/blob/main/LICENSE).

- **Author & Creator**: [Davide Di Criscito](https://github.com/dcdavidev)
- **Copyright**: © 2026 Davide Di Criscito and contributors.

For full license details and permissions, see the [LICENSE](https://github.com/famiglio/spellbook/blob/main/LICENSE) file.
