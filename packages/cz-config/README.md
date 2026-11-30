# @famiglio/cz-config

A shareable [czg](https://cz-git.qbb.sh/cli/) configuration for writing [Conventional Commits](https://www.conventionalcommits.org/) interactively, with your workspace packages offered as commit scopes.

It uses the same commit types and scopes as [`@famiglio/commitlint-config`](https://github.com/famiglio/spellbook/tree/main/packages/commitlint-config), so every message it writes passes Commitlint.

## Install

```sh
pnpm add -D @famiglio/cz-config czg
```

Peer dependency: `czg` 1.

## Usage

Create `cz.config.mjs` in the project root:

```js
export { default } from '@famiglio/cz-config';
```

Then write a commit:

```sh
pnpm exec czg
```

To change some options, spread the configuration. For example, to add the type emoji to the commit message:

```js
import { definePrompt } from 'czg';
import { config } from '@famiglio/cz-config';

export default definePrompt({
  ...config,
  useEmoji: true,
});
```

See the [czg configuration reference](https://cz-git.qbb.sh/config/) for every option.

## What's included

- **Types:** `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `chore`, `ci`, `build` and `revert`, each listed with its emoji and description. The emoji is shown in the list but left out of the message unless you set `useEmoji: true`.
- **Scopes:** `release` and the names of the workspace packages, found by asking the package manager (pnpm, Yarn, npm or Bun). You can select several scopes, which are joined with `,`. You can also type a custom scope or leave the scope empty.
- **Header:** at most 72 characters.
- **Body and breaking changes:** use `|` to start a new line. Breaking changes are asked for `feat` and `fix` commits only.
- **Issues:** an optional footer that closes issues, such as `closed: #31, #34`.
- **Alias:** `pnpm exec czg :fd` commits `docs: fix typos` without asking anything.
- **Theme:** purple prompt highlights (ANSI 256-color 135, `#af5fff`).
- **AI:** off. Set `useAI: true` and see the czg documentation to turn on AI-generated subjects.

The prompt configuration can also be imported on its own:

```js
import { prompt } from '@famiglio/cz-config/prompt';
```

## License

This project is open-source software licensed under the [MIT License](https://github.com/famiglio/spellbook/blob/main/LICENSE).

- **Author & Creator**: [Davide Di Criscito](https://github.com/dcdavidev)
- **Copyright**: © 2026 Davide Di Criscito and contributors.

For full license details and permissions, see the [LICENSE](https://github.com/famiglio/spellbook/blob/main/LICENSE) file.
