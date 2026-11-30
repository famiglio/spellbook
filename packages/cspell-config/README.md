# @famiglio/cspell-config

<!-- cspell:ignore myword -->

A shareable CSpell configuration for spell-checking code and documentation in English, Spanish, Italian, French and German.

## Install

```sh
pnpm add -D @famiglio/cspell-config cspell
```

Peer dependency: `cspell` 10.

## Usage

Create `cspell.config.mjs` in the project root:

```js
export { default } from '@famiglio/cspell-config';
```

Then check the project:

```sh
pnpm exec cspell --no-progress .
```

To add project words, spread the configuration:

```js
import recommended from '@famiglio/cspell-config/configs/recommended';

export default {
  ...recommended,
  words: [...recommended.words, 'myword'],
};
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
  "cSpell.import": ["${workspaceFolder}/cspell.config.mjs"]
}
```

`cSpell.import` loads the same `cspell.config.mjs` that the `cspell` command uses, so the editor and the command line report the same words. Unknown words are underlined as you type.

## What's included

- **Languages:** `en`, `es`, `it`, `fr` and `de`, with compound words allowed.
- **Dictionaries:**
  - General: `en-gb`, `en_US`, `es-es`, `it-it`, `fr-fr`, `de-de`, `companies`, `softwareTerms`, `misc`.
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
