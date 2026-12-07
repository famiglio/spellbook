---
name: spellbook-cz-config
description: Set up and customize the czg interactive commit prompt with @famiglio/cz-config. Covers installing czg, the config file, the commit types and workspace scopes, emoji, aliases, AI subjects and the commit script. Use when the user works on cz.config.*, czg or the commit prompt in a project that uses the spellbook configs, together with spellbook-commitlint-config, which validates the messages.
---

# spellbook cz

This skill sets up the interactive commit prompt with **`@famiglio/cz-config`**, a configuration for the [czg](https://cz-git.qbb.sh/cli/) CLI. The prompt writes Conventional Commits messages with the same types and scopes as `@famiglio/commitlint-config`, so every message it writes passes Commitlint (see the `spellbook-commitlint-config` skill).

To set up the whole suite, use the `spellbook-setup` skill (`sbx init cz`).

## 1. Install

```sh
pnpm add -D @famiglio/cz-config czg
```

Peer dependency: `czg` 1. czg needs no other prompt package, such as Commitizen.

## 2. Configuration

Create `cz.config.mjs` in the project root. czg finds it without flags:

```js
export { default } from '@famiglio/cz-config';
```

To change some options, spread the configuration:

```js
import { definePrompt } from 'czg';
import { config } from '@famiglio/cz-config';

export default definePrompt({
  ...config,
  useEmoji: true,
});
```

The prompt configuration can also be imported on its own: `import { prompt } from '@famiglio/cz-config/prompt'`. See the [czg configuration reference](https://cz-git.qbb.sh/config/) for every option.

## 3. What Is Included

- **Types:** `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `chore`, `ci`, `build` and `revert`, each with its emoji and description. The emoji is shown in the list but left out of the message unless `useEmoji: true`.
- **Scopes:** `release` and the names of the workspace packages, found by asking the package manager (pnpm, Yarn, npm or Bun). Several scopes can be selected; they are joined with `,`. A custom or empty scope is allowed too.
- **Header:** at most 72 characters.
- **Body and breaking changes:** type `|` to start a new line. Breaking changes are asked for `feat` and `fix` only.
- **Issues:** an optional footer that closes issues, such as `closed: #31, #34`.
- **Alias:** `pnpm exec czg :fd` commits `docs: fix typos` without asking anything.
- **Theme:** purple prompt highlights (ANSI 256-color 135, `#af5fff`).
- **AI:** off.

## 4. Common Customizations

All options go in the object passed to `definePrompt`, after `...config`.

| Goal                               | Option                                                    |
| ---------------------------------- | --------------------------------------------------------- |
| Add the emoji to the commit header | `useEmoji: true`                                          |
| Suggest subjects with AI           | `useAI: true` (see the czg documentation for the API key) |
| Only allow the discovered scopes   | `allowCustomScopes: false`, `allowEmptyScopes: false`     |
| Mark breaking changes with `!`     | `markBreakingChangeMode: true`                            |
| Skip questions                     | `skipQuestions: ['body', 'footerPrefix', 'footer']`       |
| Add an alias (`czg :<alias>`)      | `alias: { ...config.alias, b: 'chore(release): bump' }`   |

Keep `types`, `scopes` and `maxHeaderLength` from the preset: Commitlint rejects types, scopes and headers that do not match them.

## 5. Commands

Add a script to `package.json`:

```json
{
  "scripts": {
    "commit": "czg"
  }
}
```

- Commit interactively: `pnpm commit` (or `pnpm exec czg`).
- Use an alias: `pnpm exec czg :fd`.

The prompt is interactive: do not run it for the user from an agent. To commit from an agent, write the message yourself following the `spellbook-commitlint-config` skill and run `git commit -m`.
