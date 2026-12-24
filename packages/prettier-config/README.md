# @famiglio/prettier-config

<!-- cspell:ignore esbenp -->

A shareable Prettier configuration with formatting rules and plugins for `package.json`, shell scripts, TOML, XML, `.properties` and `.editorconfig` files, plus ready-made configurations for Astro, Svelte, Tailwind CSS, SQL and nginx.

## Install

```sh
pnpm add -D @famiglio/prettier-config prettier
```

Peer dependency: `prettier` 3.7 or later. The plugins used by the recommended configuration are installed with the package. The other [configurations](#configurations) need one more plugin, which you install yourself.

The configurations list each plugin by its absolute path, resolved from this package, so Prettier finds the plugins with every package manager, including pnpm and Yarn Plug'n'Play, without hoisting them. An optional plugin is resolved when your project installs it, and keeps its name otherwise, so Prettier reports it as missing.

## Usage

Create `prettier.config.mjs` (or `prettier.config.ts`) in the project root:

```js
export { default } from '@famiglio/prettier-config';
```

The package also has a file ready, with comments that show where plugins and overrides go. To copy it:

```sh
cp -n node_modules/@famiglio/prettier-config/assets/prettier.config.mjs prettier.config.mjs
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

## Configurations

Each configuration is the recommended configuration plus one plugin. Install that plugin next to this package.

| Configuration      | Plugin to install                         | Adds                                                          |
| ------------------ | ----------------------------------------- | ------------------------------------------------------------- |
| `recommended`      | None                                      | The default export. See [What's included](#whats-included).   |
| `astro`            | `prettier-plugin-astro`                   | Formats `.astro` files.                                       |
| `svelte`           | `prettier-plugin-svelte` (and `svelte` 5) | Formats `.svelte` files.                                      |
| `tailwind`         | `prettier-plugin-tailwindcss`             | Sorts Tailwind CSS classes.                                   |
| `sql`              | `prettier-plugin-sql`                     | Formats `.sql` files, and keeps the case of keywords.         |
| `nginx`            | `prettier-plugin-nginx`                   | Formats `nginx.conf` and `*.nginx` files.                     |
| `multiline-arrays` | `prettier-plugin-multiline-arrays`        | Keeps an array that you write across lines one item per line. |

Use one configuration:

```js
export { default } from '@famiglio/prettier-config/configs/astro';
```

### Combine configurations

`mergeConfigs` combines configurations and options. A later argument wins, every plugin and override is kept once, and `prettier-plugin-tailwindcss` always comes last, as that plugin requires:

```js
import { astro, mergeConfigs, tailwind } from '@famiglio/prettier-config';

export default mergeConfigs(astro, tailwind, { printWidth: 100 });
```

Do not list plugins by hand after `tailwind`: put the Tailwind CSS plugin anywhere but last, and it stops sorting classes.

### Tailwind CSS

With Tailwind CSS 4, tell the plugin where your CSS entry file is:

```js
import { mergeConfigs, tailwind } from '@famiglio/prettier-config';

export default mergeConfigs(tailwind, {
  tailwindStylesheet: './src/styles.css',
});
```

`prettier-plugin-tailwindcss` 0.8.1 does not sort classes in `.astro` files with `prettier-plugin-astro` 1.x. Tailwind has merged the fix ([tailwindlabs/prettier-plugin-tailwindcss#473](https://github.com/tailwindlabs/prettier-plugin-tailwindcss/pull/473)) but not released it yet. `.astro` files are still formatted, and classes in `.svelte`, HTML and JSX files are sorted.

## VS Code

Install the [Prettier](https://marketplace.visualstudio.com/items?itemName=esbenp.prettier-vscode) extension (`esbenp.prettier-vscode`). To recommend it to everyone who opens the project, add it to `.vscode/extensions.json`:

```json
{
  "recommendations": ["esbenp.prettier-vscode"]
}
```

Then add these settings to `.vscode/settings.json`:

<!-- prettier-ignore -->
```jsonc
{
  // Prettier
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.formatOnSave": true
}
```

The extension uses the `prettier` and the plugins installed in your project, and reads your `prettier.config.*`, so files are formatted on save exactly as `prettier --write` formats them.

## What's included

### Formatting rules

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

### Plugins

- [`prettier-plugin-ini`](https://github.com/kddeisz/prettier-plugin-ini): formats INI files, used for `.editorconfig`.
- [`prettier-plugin-packagejson`](https://github.com/matzkoh/prettier-plugin-packagejson): sorts the keys of `package.json`.
- [`prettier-plugin-properties`](https://github.com/eemeli/prettier-plugin-properties): formats Java `.properties` files.
- [`prettier-plugin-sh`](https://github.com/un-ts/prettier/tree/master/packages/sh): formats shell scripts.
- [`prettier-plugin-toml`](https://github.com/un-ts/prettier/tree/master/packages/toml): formats TOML files.
- [`@prettier/plugin-xml`](https://github.com/prettier/plugin-xml): formats XML files.

### File overrides

| Files                                         | Options                                                                       |
| --------------------------------------------- | ----------------------------------------------------------------------------- |
| `.czrc`                                       | Parsed as JSON.                                                               |
| `*.jsonc`, `tsconfig*.json`, `.vscode/*.json` | Parsed as JSONC, with trailing commas.                                        |
| `*.toml`                                      | `printWidth: 100`.                                                            |
| SVG, XML, plist, project files and manifests  | Parsed with the XML parser.                                                   |
| `.editorconfig`                               | Parsed with the INI parser.                                                   |
| `*.properties`                                | Parsed with the properties parser, which the INI plugin would otherwise take. |

## License

[MIT](./LICENSE)
