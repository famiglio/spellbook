# @famiglio/cz-config

A shareable [czg](https://cz-git.qbb.sh/cli/) configuration for writing [Conventional Commits](https://www.conventionalcommits.org/) interactively, with your workspace packages offered as commit scopes.

It uses the same commit types and scopes as [`@famiglio/commitlint-config`](https://github.com/famiglio/spellbook/tree/main/packages/commitlint-config), so every message it writes passes Commitlint.

## Install

```sh
pnpm add -D @famiglio/cz-config czg
```

Peer dependency: `czg` 1.3.9 or later.

## Usage

Create `cz.config.mjs` in the project root:

```js
export { default } from '@famiglio/cz-config';
```

The package also has a file ready, with a comment that shows how to turn on the emoji. To copy it:

```sh
cp -n node_modules/@famiglio/cz-config/assets/cz.config.mjs cz.config.mjs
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

To offer more scopes, such as `docs` or `deps`, build the configuration with `createConfig`, and pass the same scopes to `createConfig` of `@famiglio/commitlint-config`:

```js
import { createConfig } from '@famiglio/cz-config';

export default createConfig({ scopes: ['docs', 'deps'] });
```

See the [czg configuration reference](https://cz-git.qbb.sh/config/) for every option.

## What's included

- **Types:** `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `chore`, `ci`, `build` and `revert`, each listed with its emoji and description. The emoji is shown in the list but left out of the message unless you set `useEmoji: true`.
- **Scopes:** `release` and the names of the workspace packages, found by asking the package manager (pnpm, Yarn, npm or Bun). You can select several scopes, which are joined with `,`, or leave the scope empty. Custom scopes are disallowed (`allowCustomScopes: false`) so messages match `@famiglio/commitlint-config`, unless no workspace package is found, as in a single-package repository: then you can type any scope, which Commitlint accepts too.
- **Header and subject:** at most 99 characters, so the header stays within Commitlint's 100 after czg adds a breaking-change `!`, non-empty (`minSubjectLength: 1`), with a lowercase first letter (`upperCaseSubject: false`).
- **Body and breaking changes:** wraps lines at 100 characters (`breaklineNumber: 100`); use `|` to start a new line. Breaking changes mark `!` before the colon (`markBreakingChangeMode: true`) and are asked for `feat` and `fix` commits.
- **Issues:** an optional footer with `Closes`, `Fixes`, or `Refs`, such as `Closes #31, #34`.
- **Alias:** `pnpm exec czg :fd` commits `docs: fix typos` without asking anything.
- **Theme:** purple prompt highlights (ANSI 256-color 135, `#af5fff`).
- **AI:** off. Set `useAI: true` and see the czg documentation to turn on AI-generated subjects.

The prompt configuration and theme code can also be imported on their own from either `@famiglio/cz-config` or `@famiglio/cz-config/prompt`:

```js
import { prompt, THEME_COLOR_CODE } from '@famiglio/cz-config/prompt';
```

## License

[MIT](./LICENSE)
