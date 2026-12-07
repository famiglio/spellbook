---
name: spellbook-prettier-config
description: Configure and troubleshoot Prettier with @famiglio/prettier-config. Covers the formatting rules, the plugins for package.json, shell, TOML, XML, .properties and .editorconfig files, the astro, svelte, tailwind, sql, nginx and multiline-arrays configurations, combining them with mergeConfigs, the pnpm publicHoistPattern the plugins need, overriding options, .prettierignore, and the VS Code Prettier settings. Use when the user works on prettier.config.* or formatting in a project that uses the spellbook configs.
---

# spellbook Prettier

This skill configures Prettier with **`@famiglio/prettier-config`**, which sets the formatting rules and adds plugins for `package.json`, shell scripts, TOML, XML, `.properties` and `.editorconfig` files. It also has configurations for Astro, Svelte, Tailwind CSS, SQL and nginx.

To set up the whole suite, use the `spellbook-setup` skill (`sbx init prettier`).

## 1. Install

```sh
pnpm add -D @famiglio/prettier-config prettier
```

Peer dependency: `prettier` 3. The plugins of the recommended configuration are installed with the package. The other configurations need one more plugin (section 3).

### pnpm Needs `publicHoistPattern`

pnpm does not hoist the dependencies of a package, so Prettier cannot find the plugins that this package installs. Add these lines to the `pnpm-workspace.yaml` of the project root (create the file if the project has none), then run `pnpm install` again:

```yaml
publicHoistPattern:
  - '*prettier-plugin-*'
  - '@prettier/plugin-*'
```

npm, Yarn and Bun hoist the plugins by default and need no change. `sbx init prettier` adds these lines for you.

## 2. Configuration

Create `prettier.config.mjs` (or `prettier.config.ts`) in the project root:

```js
export { default } from '@famiglio/prettier-config';
```

Or reference the package from `package.json`:

```json
{
  "prettier": "@famiglio/prettier-config"
}
```

To change some options, spread the configuration:

```js
import recommended from '@famiglio/prettier-config/configs/recommended';

export default {
  ...recommended,
  printWidth: 100,
};
```

Keep `printWidth`, `tabWidth` and `endOfLine` unless the user asks: `@famiglio/editorconfig` and `@famiglio/vscode-config` use the same values.

## 3. Configurations

Each configuration is the recommended configuration plus one plugin. Install that plugin as a dev dependency.

| Configuration      | Install                                 | Adds                                               |
| ------------------ | --------------------------------------- | -------------------------------------------------- |
| `astro`            | `prettier-plugin-astro`                 | `.astro` files                                     |
| `svelte`           | `prettier-plugin-svelte` and `svelte` 5 | `.svelte` files                                    |
| `tailwind`         | `prettier-plugin-tailwindcss`           | Sorted Tailwind CSS classes                        |
| `sql`              | `prettier-plugin-sql`                   | `.sql` files, keyword case kept                    |
| `nginx`            | `prettier-plugin-nginx`                 | `nginx.conf` and `*.nginx` files                   |
| `multiline-arrays` | `prettier-plugin-multiline-arrays`      | Arrays written across lines stay one item per line |

Use one: `export { default } from '@famiglio/prettier-config/configs/astro';`

Combine several, or add options, with `mergeConfigs`. A later argument wins, plugins and overrides are kept once, and `prettier-plugin-tailwindcss` is moved last, which that plugin requires:

```js
import { astro, mergeConfigs, tailwind } from '@famiglio/prettier-config';

export default mergeConfigs(astro, tailwind, { printWidth: 100 });
```

- Never add plugins by hand after the Tailwind CSS plugin, and never spread `plugins` arrays yourself: use `mergeConfigs`.
- With Tailwind CSS 4, add `{ tailwindStylesheet: './src/styles.css' }` (the CSS entry file) as the last argument.
- `prettier-plugin-tailwindcss` 0.8.1 does not sort classes in `.astro` files with `prettier-plugin-astro` 1.x; the fix is merged upstream but not released. Formatting `.astro` files still works.
- Prisma: use `prisma format`, not a Prettier plugin.

## 4. Formatting Rules

| Option            | Value         |
| ----------------- | ------------- |
| `semi`            | `true`        |
| `singleQuote`     | `true`        |
| `trailingComma`   | `'all'`       |
| `printWidth`      | `80`          |
| `tabWidth`        | `2`           |
| `useTabs`         | `false`       |
| `arrowParens`     | `'always'`    |
| `endOfLine`       | `'lf'`        |
| `bracketSpacing`  | `true`        |
| `bracketSameLine` | `false`       |
| `quoteProps`      | `'as-needed'` |
| `proseWrap`       | `'preserve'`  |

## 5. Plugins and Overrides

Plugins of the recommended configuration: `prettier-plugin-ini` (for `.editorconfig`), `prettier-plugin-packagejson` (sorts the keys of `package.json`), `prettier-plugin-properties`, `prettier-plugin-sh`, `prettier-plugin-toml` and `@prettier/plugin-xml`.

| Files                                        | Options                            |
| -------------------------------------------- | ---------------------------------- |
| `.czrc`                                      | Parsed as JSON.                    |
| `*.jsonc`                                    | No trailing commas.                |
| `*.toml`                                     | `printWidth: 100`.                 |
| SVG, XML, plist, project files and manifests | Parsed with the XML parser.        |
| `.editorconfig`                              | Parsed with the INI parser.        |
| `*.properties`                               | Parsed with the properties parser. |

## 6. `.prettierignore`

`sbx init prettier` writes a `.prettierignore` with the shared ignore patterns of `@famiglio/shared-spells` (build outputs, caches, lock files, tool folders). The same patterns are exported by `@famiglio/prettier-config/prettierignore`. Add project paths at the end of the file.

## 7. Commands

- Check: `pnpm exec prettier --ignore-unknown --check .`
- Write: `pnpm exec prettier --ignore-unknown --write .`

`--ignore-unknown` skips files that no parser or plugin supports.

## 8. VS Code

Recommend `esbenp.prettier-vscode` in `.vscode/extensions.json`, and add to `.vscode/settings.json`:

<!-- prettier-ignore -->
```jsonc
{
  // Prettier
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.formatOnSave": true
}
```

The extension uses the `prettier` and the plugins installed in the project, so files are formatted on save as `prettier --write` formats them.

## Troubleshooting

| Problem                                             | Fix                                                                                                  |
| --------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `Cannot find package 'prettier-plugin-…'` with pnpm | Add the `publicHoistPattern` of section 1, then run `pnpm install`.                                  |
| `package.json` keys are not sorted                  | The plugins did not load. Check the `publicHoistPattern`.                                            |
| ESLint reports Prettier problems                    | `@famiglio/eslint-plugin` runs Prettier as a rule. Run `prettier --write` or `eslint --fix`.         |
| Tailwind CSS classes are not sorted                 | Use `mergeConfigs`, which puts `prettier-plugin-tailwindcss` last. In `.astro` files, see section 3. |
| VS Code formats differently from the command line   | Set `esbenp.prettier-vscode` as the default formatter, and install the project dependencies.         |

<!-- cspell:ignore esbenp -->
